import { Router } from 'express';

export const messagesRoutes = Router();

messagesRoutes.post('/schedule', async (req, res) => {
  try {
    const { teamId, channel, channelName, message, scheduledTime } = req.body;

    if (!teamId || !channel || !channelName || !message || !scheduledTime) {
      return res.status(400).json({ 
        error: 'All fields are required' 
      });
    }

    // Validate scheduled time is in the future
    const scheduledDate = new Date(scheduledTime);
    const now = new Date();
    
    if (scheduledDate <= now) {
      return res.status(400).json({ 
        error: 'Scheduled time must be in the future' 
      });
    }

    const token = await req.database.getSlackToken(teamId);
    if (!token) {
      return res.status(400).json({ error: 'No valid token found for team' });
    }

    const messageId = await req.schedulerService.scheduleMessage({
      userId: token.userId,
      teamId,
      channel,
      channelName,
      message,
      scheduledTime: scheduledDate.toISOString(),
      status: 'pending',
    });

    res.json({ success: true, messageId });
  } catch (error) {
    console.error('Error scheduling message:', error);
    res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Failed to schedule message' 
    });
  }
});

messagesRoutes.get('/scheduled/:teamId', async (req, res) => {
  try {
    const { teamId } = req.params;
    const messages = await req.schedulerService.getScheduledMessages(teamId);
    
    res.json({ messages });
  } catch (error) {
    console.error('Error fetching scheduled messages:', error);
    res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Failed to fetch scheduled messages' 
    });
  }
});

messagesRoutes.post('/cancel/:messageId', async (req, res) => {
  try {
    const { messageId } = req.params;
    
    await req.schedulerService.cancelScheduledMessage(parseInt(messageId));
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error cancelling message:', error);
    res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Failed to cancel message' 
    });
  }
});