import axios from 'axios';
import type { Database, SlackToken } from '../database/index.js';

export interface SlackChannel {
  id: string;
  name: string;
  is_channel: boolean;
  is_group: boolean;
  is_im: boolean;
  is_private: boolean;
}

export interface SlackUser {
  id: string;
  name: string;
  real_name: string;
  team_id: string;
}

export class SlackService {
  constructor(private database: Database) {}

  async exchangeCodeForToken(code: string): Promise<{
    accessToken: string;
    teamId: string;
    teamName: string;
    userId: string;
    scope: string;
  }> {
    try {
      const response = await axios.post('https://slack.com/api/oauth.v2.access', null, {
        params: {
          client_id: process.env.SLACK_CLIENT_ID,
          client_secret: process.env.SLACK_CLIENT_SECRET,
          code,
        },
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });

      if (!response.data.ok) {
        throw new Error(response.data.error || 'OAuth exchange failed');
      }

      const { access_token, team, authed_user, scope } = response.data;

      return {
        accessToken: access_token,
        teamId: team.id,
        teamName: team.name,
        userId: authed_user.id,
        scope: scope,
      };
    } catch (error) {
      console.error('Error exchanging code for token:', error);
      throw new Error('Failed to exchange authorization code');
    }
  }

  async getChannels(teamId: string): Promise<SlackChannel[]> {
    const token = await this.database.getSlackToken(teamId);
    if (!token) {
      throw new Error('No valid token found for team');
    }

    try {
      const response = await axios.get('https://slack.com/api/conversations.list', {
        headers: {
          'Authorization': `Bearer ${token.accessToken}`,
        },
        params: {
          types: 'public_channel,private_channel',
          exclude_archived: true,
          limit: 100,
        },
      });

      if (!response.data.ok) {
        if (response.data.error === 'invalid_auth') {
          throw new Error('Token expired or invalid');
        }
        throw new Error(response.data.error || 'Failed to fetch channels');
      }

      return response.data.channels;
    } catch (error) {
      console.error('Error fetching channels:', error);
      throw error;
    }
  }

  async sendMessage(teamId: string, channel: string, text: string): Promise<void> {
    const token = await this.database.getSlackToken(teamId);
    if (!token) {
      throw new Error('No valid token found for team');
    }

    try {
      const response = await axios.post('https://slack.com/api/chat.postMessage', {
        channel,
        text,
      }, {
        headers: {
          'Authorization': `Bearer ${token.accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.data.ok) {
        if (response.data.error === 'invalid_auth') {
          throw new Error('Token expired or invalid');
        }
        throw new Error(response.data.error || 'Failed to send message');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  }

  async getUserInfo(teamId: string): Promise<SlackUser> {
    const token = await this.database.getSlackToken(teamId);
    if (!token) {
      throw new Error('No valid token found for team');
    }

    try {
      const response = await axios.get('https://slack.com/api/users.info', {
        headers: {
          'Authorization': `Bearer ${token.accessToken}`,
        },
        params: {
          user: token.userId,
        },
      });

      if (!response.data.ok) {
        throw new Error(response.data.error || 'Failed to fetch user info');
      }

      return response.data.user;
    } catch (error) {
      console.error('Error fetching user info:', error);
      throw error;
    }
  }

  async testConnection(teamId: string): Promise<boolean> {
    try {
      const token = await this.database.getSlackToken(teamId);
      if (!token) {
        return false;
      }

      const response = await axios.get('https://slack.com/api/auth.test', {
        headers: {
          'Authorization': `Bearer ${token.accessToken}`,
        },
      });

      return response.data.ok;
    } catch (error) {
      console.error('Error testing connection:', error);
      return false;
    }
  }
}