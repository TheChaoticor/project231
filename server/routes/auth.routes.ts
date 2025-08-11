import { Router } from 'express';

export const authRoutes = Router();

authRoutes.get('/slack', (req, res) => {
  const clientId = process.env.SLACK_CLIENT_ID;
  const redirectUri = process.env.SLACK_REDIRECT_URI;
  const scopes = 'channels:read,chat:write,users:read';

  const authUrl = `https://slack.com/oauth/v2/authorize?client_id=${clientId}&scope=${scopes}&redirect_uri=${encodeURIComponent(redirectUri!)}&response_type=code`;

  res.json({ authUrl });
});

authRoutes.post('/slack/callback', async (req, res) => {
  try {
    const { code } = req.body;

    if (!code) {
      return res.status(400).json({ error: 'Authorization code required' });
    }

    const tokenData = await req.slackService.exchangeCodeForToken(code);

    await req.database.saveSlackToken({
      userId: tokenData.userId,
      teamId: tokenData.teamId,
      accessToken: tokenData.accessToken,
      scope: tokenData.scope,
      teamName: tokenData.teamName,
    });

    res.json({
      success: true,
      teamId: tokenData.teamId,
      teamName: tokenData.teamName,
    });
  } catch (error) {
    console.error('OAuth callback error:', error);
    res.status(400).json({ 
      error: error instanceof Error ? error.message : 'Authentication failed' 
    });
  }
});

authRoutes.get('/status/:teamId', async (req, res) => {
  try {
    const { teamId } = req.params;
    const token = await req.database.getSlackToken(teamId);
    
    if (!token) {
      return res.json({ connected: false });
    }

    const isConnected = await req.slackService.testConnection(teamId);
    
    res.json({
      connected: isConnected,
      teamName: token.teamName,
      teamId: token.teamId,
    });
  } catch (error) {
    console.error('Status check error:', error);
    res.json({ connected: false });
  }
});