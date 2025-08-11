export interface ConnectionStatus {
  connected: boolean;
  loading: boolean;
  teamId?: string;
  teamName?: string;
}

export interface SlackChannel {
  id: string;
  name: string;
  is_channel: boolean;
  is_group: boolean;
  is_im: boolean;
  is_private: boolean;
}

export interface ScheduledMessage {
  id: number;
  userId: string;
  teamId: string;
  channel: string;
  channelName: string;
  message: string;
  scheduledTime: string;
  status: 'pending' | 'sent' | 'cancelled' | 'failed';
  createdAt: string;
  updatedAt: string;
  errorMessage?: string;
}