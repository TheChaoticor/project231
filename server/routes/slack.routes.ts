import { Router } from 'express';

export const slackRoutes = Router();

slackRoutes.get('/channels/:teamId', async (req, res) => {
  try {
    const { teamId } = req.params;
    const channels = await req.slackService.getChannels(teamId);
    
    res.json({ channels });
  } catch (error) {
    console.error('Error fetching channels:', error);
    res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Failed to fetch channels' 
    });
  }
});

slackRoutes.post('/send-message', async (req, res) => {
  try {
    const { teamId, channel, message } = req.body;

    if (!teamId || !channel || !message) {
      return res.status(400).json({ 
        error: 'Team ID, channel, and message are required' 
      });
    }

    await req.slackService.sendMessage(teamId, channel, message);
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Failed to send message' 
    });
  }
});

slackRoutes.get('/user/:teamId', async (req, res) => {
  try {
    const { teamId } = req.params;
    const user = await req.slackService.getUserInfo(teamId);
    
    res.json({ user });
  } catch (error) {
    console.error('Error fetching user info:', error);
    res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Failed to fetch user info' 
    });
  }
});