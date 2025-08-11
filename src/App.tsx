import React, { useState, useEffect } from 'react';
import { SlackIcon, MessageSquare, Calendar, Settings, CheckCircle, AlertCircle } from 'lucide-react';
import { SlackConnection } from './components/SlackConnection';
import { MessageComposer } from './components/MessageComposer';
import { ScheduledMessages } from './components/ScheduledMessages';
import { ConnectionStatus } from './types';

const API_BASE_URL = 'http://localhost:3001';

function App() {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>({
    connected: false,
    loading: true
  });
  const [activeTab, setActiveTab] = useState<'compose' | 'scheduled'>('compose');

  useEffect(() => {
    checkConnectionStatus();
  }, []);

  const checkConnectionStatus = async () => {
    try {
      const teamId = localStorage.getItem('slackTeamId');
      if (!teamId) {
        setConnectionStatus({ connected: false, loading: false });
        return;
      }

      const response = await fetch(`${API_BASE_URL}/auth/status/${teamId}`);
      const data = await response.json();
      
      if (data.connected) {
        setConnectionStatus({
          connected: true,
          loading: false,
          teamId: data.teamId,
          teamName: data.teamName
        });
      } else {
        localStorage.removeItem('slackTeamId');
        setConnectionStatus({ connected: false, loading: false });
      }
    } catch (error) {
      console.error('Error checking connection status:', error);
      setConnectionStatus({ connected: false, loading: false });
    }
  };

  const handleConnectionSuccess = (teamId: string, teamName: string) => {
    localStorage.setItem('slackTeamId', teamId);
    setConnectionStatus({
      connected: true,
      loading: false,
      teamId,
      teamName
    });
  };

  const handleDisconnect = () => {
    localStorage.removeItem('slackTeamId');
    setConnectionStatus({ connected: false, loading: false });
  };

  if (connectionStatus.loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Checking connection status...</p>
        </div>
      </div>
    );
  }

  if (!connectionStatus.connected) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <SlackConnection onSuccess={handleConnectionSuccess} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <SlackIcon className="h-8 w-8 text-indigo-600" />
              <h1 className="text-2xl font-bold text-gray-900">Slack Connect</h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>Connected to <strong>{connectionStatus.teamName}</strong></span>
              </div>
              <button
                onClick={handleDisconnect}
                className="text-red-600 hover:text-red-700 text-sm font-medium transition-colors"
              >
                Disconnect
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            <button
              onClick={() => setActiveTab('compose')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'compose'
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <MessageSquare className="h-4 w-4 inline mr-2" />
              Compose Message
            </button>
            <button
              onClick={() => setActiveTab('scheduled')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'scheduled'
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Calendar className="h-4 w-4 inline mr-2" />
              Scheduled Messages
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {activeTab === 'compose' && (
          <MessageComposer teamId={connectionStatus.teamId!} />
        )}
        {activeTab === 'scheduled' && (
          <ScheduledMessages teamId={connectionStatus.teamId!} />
        )}
      </main>
    </div>
  );
}

export default App;