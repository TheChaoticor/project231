import React, { useState, useEffect } from 'react';
import { Send, Calendar, Hash, MessageSquare, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { SlackChannel } from '../types';
import { format } from 'date-fns';

const API_BASE_URL = 'http://localhost:3001';

interface MessageComposerProps {
  teamId: string;
}

export function MessageComposer({ teamId }: MessageComposerProps) {
  const [channels, setChannels] = useState<SlackChannel[]>([]);
  const [selectedChannel, setSelectedChannel] = useState<string>('');
  const [message, setMessage] = useState('');
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduledTime, setScheduledTime] = useState('');
  const [loading, setLoading] = useState({
    channels: true,
    sending: false
  });
  const [notification, setNotification] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    fetchChannels();
  }, [teamId]);

  useEffect(() => {
    // Set default scheduled time to 1 hour from now
    if (isScheduled && !scheduledTime) {
      const now = new Date();
      now.setHours(now.getHours() + 1);
      setScheduledTime(format(now, "yyyy-MM-dd'T'HH:mm"));
    }
  }, [isScheduled]);

  const fetchChannels = async () => {
    try {
      setLoading(prev => ({ ...prev, channels: true }));
      const response = await fetch(`${API_BASE_URL}/slack/channels/${teamId}`);
      const data = await response.json();
      
      if (response.ok) {
        setChannels(data.channels || []);
      } else {
        showNotification('error', data.error || 'Failed to fetch channels');
      }
    } catch (error) {
      console.error('Error fetching channels:', error);
      showNotification('error', 'Failed to fetch channels');
    } finally {
      setLoading(prev => ({ ...prev, channels: false }));
    }
  };

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 5000);
  };

  const handleSendMessage = async () => {
    if (!selectedChannel || !message.trim()) {
      showNotification('error', 'Please select a channel and enter a message');
      return;
    }

    if (isScheduled) {
      if (!scheduledTime) {
        showNotification('error', 'Please select a scheduled time');
        return;
      }

      const scheduledDate = new Date(scheduledTime);
      const now = new Date();
      
      if (scheduledDate <= now) {
        showNotification('error', 'Scheduled time must be in the future');
        return;
      }
    }

    try {
      setLoading(prev => ({ ...prev, sending: true }));

      if (isScheduled) {
        // Schedule message
        const selectedChannelObj = channels.find(c => c.id === selectedChannel);
        const response = await fetch(`${API_BASE_URL}/messages/schedule`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            teamId,
            channel: selectedChannel,
            channelName: selectedChannelObj?.name || 'Unknown',
            message,
            scheduledTime: new Date(scheduledTime).toISOString(),
          }),
        });

        const data = await response.json();
        
        if (response.ok) {
          showNotification('success', `Message scheduled for ${format(new Date(scheduledTime), 'MMM dd, yyyy at HH:mm')}`);
          setMessage('');
          setScheduledTime('');
        } else {
          showNotification('error', data.error || 'Failed to schedule message');
        }
      } else {
        // Send immediately
        const response = await fetch(`${API_BASE_URL}/slack/send-message`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            teamId,
            channel: selectedChannel,
            message,
          }),
        });

        const data = await response.json();
        
        if (response.ok) {
          showNotification('success', 'Message sent successfully!');
          setMessage('');
        } else {
          showNotification('error', data.error || 'Failed to send message');
        }
      }
    } catch (error) {
      console.error('Error sending message:', error);
      showNotification('error', 'Failed to send message');
    } finally {
      setLoading(prev => ({ ...prev, sending: false }));
    }
  };

  const getSelectedChannelName = () => {
    const channel = channels.find(c => c.id === selectedChannel);
    return channel ? `#${channel.name}` : 'Select a channel';
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Notification */}
      {notification && (
        <div className={`rounded-lg p-4 ${
          notification.type === 'success' 
            ? 'bg-green-50 border border-green-200' 
            : 'bg-red-50 border border-red-200'
        }`}>
          <div className="flex items-center">
            {notification.type === 'success' ? (
              <CheckCircle className="h-5 w-5 text-green-400 mr-3" />
            ) : (
              <AlertCircle className="h-5 w-5 text-red-400 mr-3" />
            )}
            <p className={`text-sm ${
              notification.type === 'success' ? 'text-green-700' : 'text-red-700'
            }`}>
              {notification.message}
            </p>
          </div>
        </div>
      )}

      {/* Main Card */}
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center">
            <MessageSquare className="h-5 w-5 mr-2" />
            Compose Message
          </h2>
        </div>

        <div className="p-6 space-y-6">
          {/* Send Type Toggle */}
          <div className="flex space-x-4">
            <button
              onClick={() => setIsScheduled(false)}
              className={`flex items-center px-4 py-2 rounded-lg font-medium transition-colors ${
                !isScheduled
                  ? 'bg-indigo-100 text-indigo-700 border-2 border-indigo-300'
                  : 'bg-gray-100 text-gray-600 border-2 border-transparent hover:bg-gray-200'
              }`}
            >
              <Send className="h-4 w-4 mr-2" />
              Send Now
            </button>
            <button
              onClick={() => setIsScheduled(true)}
              className={`flex items-center px-4 py-2 rounded-lg font-medium transition-colors ${
                isScheduled
                  ? 'bg-indigo-100 text-indigo-700 border-2 border-indigo-300'
                  : 'bg-gray-100 text-gray-600 border-2 border-transparent hover:bg-gray-200'
              }`}
            >
              <Clock className="h-4 w-4 mr-2" />
              Schedule
            </button>
          </div>

          {/* Channel Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Hash className="h-4 w-4 inline mr-1" />
              Select Channel
            </label>
            {loading.channels ? (
              <div className="animate-pulse bg-gray-200 h-10 rounded-lg"></div>
            ) : (
              <select
                value={selectedChannel}
                onChange={(e) => setSelectedChannel(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
              >
                <option value="">Select a channel...</option>
                {channels.map((channel) => (
                  <option key={channel.id} value={channel.id}>
                    #{channel.name}
                    {channel.is_private && ' (Private)'}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Scheduled Time */}
          {isScheduled && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar className="h-4 w-4 inline mr-1" />
                Scheduled Time
              </label>
              <input
                type="datetime-local"
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
                min={format(new Date(), "yyyy-MM-dd'T'HH:mm")}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
              />
              {scheduledTime && (
                <p className="text-sm text-gray-500 mt-1">
                  Will be sent on {format(new Date(scheduledTime), 'EEEE, MMMM dd, yyyy at HH:mm')}
                </p>
              )}
            </div>
          )}

          {/* Message Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Message
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={6}
              placeholder="Type your message here..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none transition-colors"
            />
            <div className="flex justify-between items-center mt-2">
              <span className="text-sm text-gray-500">
                {message.length} characters
              </span>
              {selectedChannel && (
                <span className="text-sm text-gray-600">
                  Sending to: <strong>{getSelectedChannelName()}</strong>
                </span>
              )}
            </div>
          </div>

          {/* Send Button */}
          <button
            onClick={handleSendMessage}
            disabled={loading.sending || !selectedChannel || !message.trim()}
            className="w-full bg-indigo-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
          >
            {loading.sending ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                {isScheduled ? 'Scheduling...' : 'Sending...'}
              </>
            ) : (
              <>
                {isScheduled ? (
                  <Clock className="h-5 w-5 mr-2" />
                ) : (
                  <Send className="h-5 w-5 mr-2" />
                )}
                {isScheduled ? 'Schedule Message' : 'Send Message'}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}