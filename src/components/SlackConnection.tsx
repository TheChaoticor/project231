import React, { useState } from 'react';
import { SlackIcon, ExternalLink, CheckCircle, AlertCircle } from 'lucide-react';

const API_BASE_URL = 'http://localhost:3001';

interface SlackConnectionProps {
  onSuccess: (teamId: string, teamName: string) => void;
}

export function SlackConnection({ onSuccess }: SlackConnectionProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const initiateSlackOAuth = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`${API_BASE_URL}/auth/slack`);
      const data = await response.json();

      if (data.authUrl) {
        // Open Slack OAuth in a popup
        const popup = window.open(
          data.authUrl,
          'slack-oauth',
          'width=600,height=600,scrollbars=yes,resizable=yes'
        );

        // Listen for the OAuth callback
        const checkClosed = setInterval(() => {
          if (popup?.closed) {
            clearInterval(checkClosed);
            setLoading(false);
          }
        }, 1000);

        // Listen for message from popup
        const handleMessage = (event: MessageEvent) => {
          if (event.origin !== window.location.origin) return;

          if (event.data.type === 'SLACK_OAUTH_SUCCESS') {
            clearInterval(checkClosed);
            popup?.close();
            onSuccess(event.data.teamId, event.data.teamName);
            setLoading(false);
            window.removeEventListener('message', handleMessage);
          } else if (event.data.type === 'SLACK_OAUTH_ERROR') {
            clearInterval(checkClosed);
            popup?.close();
            setError(event.data.error);
            setLoading(false);
            window.removeEventListener('message', handleMessage);
          }
        };

        window.addEventListener('message', handleMessage);
      }
    } catch (error) {
      console.error('Error initiating OAuth:', error);
      setError('Failed to initiate Slack connection');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <SlackIcon className="h-20 w-20 text-indigo-600 mx-auto mb-6" />
          <h2 className="text-3xl font-extrabold text-gray-900 mb-2">
            Welcome to Slack Connect
          </h2>
          <p className="text-gray-600 mb-8">
            Connect your Slack workspace to send and schedule messages
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Connect Your Workspace
              </h3>
              <p className="text-sm text-gray-600 mb-6">
                Grant permission to send messages to your Slack channels
              </p>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center">
                  <AlertCircle className="h-5 w-5 text-red-400 mr-3" />
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              </div>
            )}

            <button
              onClick={initiateSlackOAuth}
              disabled={loading}
              className="w-full flex items-center justify-center px-4 py-3 border border-transparent text-base font-medium rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                  Connecting...
                </>
              ) : (
                <>
                  <SlackIcon className="h-5 w-5 mr-3" />
                  Connect to Slack
                  <ExternalLink className="h-4 w-4 ml-2" />
                </>
              )}
            </button>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="text-sm font-semibold text-blue-900 mb-2">
                What we'll access:
              </h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li className="flex items-center">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  View your channels
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Send messages to channels
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Access your user information
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}