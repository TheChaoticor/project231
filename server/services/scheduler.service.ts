import cron from 'node-cron';
import type { Database, ScheduledMessage } from '../database/index.js';
import type { SlackService } from './slack.service.js';

export class SchedulerService {
  private cronJob: cron.ScheduledTask | null = null;

  constructor(
    private database: Database,
    private slackService: SlackService
  ) {}

  async initialize(): Promise<void> {
    // Check for pending messages every minute
    this.cronJob = cron.schedule('* * * * *', async () => {
      await this.processPendingMessages();
    });

    console.log('⏰ Scheduler service initialized');
  }

  private async processPendingMessages(): Promise<void> {
    try {
      const pendingMessages = await this.database.getPendingMessages();
      
      for (const message of pendingMessages) {
        await this.sendScheduledMessage(message);
      }
    } catch (error) {
      console.error('Error processing pending messages:', error);
    }
  }

  private async sendScheduledMessage(message: ScheduledMessage): Promise<void> {
    try {
      await this.slackService.sendMessage(
        message.teamId,
        message.channel,
        message.message
      );

      await this.database.updateScheduledMessage(message.id!, {
        status: 'sent',
      });

      console.log(`✅ Sent scheduled message ${message.id} to ${message.channelName}`);
    } catch (error) {
      console.error(`❌ Failed to send scheduled message ${message.id}:`, error);
      
      await this.database.updateScheduledMessage(message.id!, {
        status: 'failed',
        errorMessage: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async scheduleMessage(message: Omit<ScheduledMessage, 'id' | 'createdAt' | 'updatedAt'>): Promise<number> {
    const messageId = await this.database.saveScheduledMessage(message);
    console.log(`📅 Scheduled message ${messageId} for ${message.scheduledTime}`);
    return messageId;
  }

  async cancelScheduledMessage(messageId: number): Promise<void> {
    await this.database.updateScheduledMessage(messageId, {
      status: 'cancelled',
    });
    console.log(`❌ Cancelled scheduled message ${messageId}`);
  }

  async getScheduledMessages(teamId: string): Promise<ScheduledMessage[]> {
    return this.database.getScheduledMessages(teamId);
  }

  destroy(): void {
    if (this.cronJob) {
      this.cronJob.destroy();
      console.log('⏰ Scheduler service destroyed');
    }
  }
}