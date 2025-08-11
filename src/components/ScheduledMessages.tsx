import React, { useState, useEffect } from 'react';
import { Calendar, Hash, Clock, X, CheckCircle, XCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { ScheduledMessage } from '../types';
import { format, isPast } from 'date-fns';

const API_BASE_URL = 'http://localhost:3001';

interface ScheduledMessagesProps {
  teamId: string;
}

export function ScheduledMessages({ teamId }: ScheduledMessagesProps) {
  const [messages, setMessages] = useState<ScheduledMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<number | null>(null);
  const [notification, setNotification] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    fetchScheduledMessages();
    
    // Refresh every 30 seconds to update status
    const interval = setInterval(fetchScheduledMessages, 30000);
    return () => clearInterval(interval);
  }, [teamId]);

  const fetchScheduledMessages = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/messages/scheduled/${teamId}`);
      const data = await response.json();
      
      if (response.ok) {
        setMessages(data.messages || []);
      } else {
        showNotification('error', data.error || 'Failed to fetch scheduled messages');
      }
    } catch (error) {
      console.error('Error fetching scheduled messages:', error);
      showNotification('error', 'Failed to fetch scheduled messages');
    } finally {
      setLoading(false);
    }
  };

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleCancelMessage = async (messageId: number) => {
    try {
      setCancellingId(messageId);
      
      const response = await fetch(`${API_BASE_URL}/messages/cancel/${messageId}`, {
        method: 'POST',
      });

      const data = await response.json();
      
      if (response.ok) {
        showNotification('success', 'Message cancelled successfully');
        fetchScheduledMessages(); // Refresh the list
      } else {
        showNotification('error', data.error || 'Failed to cancel message');
      }
    } catch (error) {
      console.error('Error cancelling message:', error);
      showNotification('error', 'Failed to cancel message');
    } finally {
      setCancellingId(null);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'sent':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'cancelled':
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'failed':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      case 'pending':
      default:
        return <Clock className="h-5 w-5 text-yellow-500" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'sent':
        return 'Sent';
      case 'cancelled':
        return 'Cancelled';
      case 'failed':
        return 'Failed';
      case 'pending':
      default:
        return 'Pending';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'sent':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      case 'pending':
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  const groupedMessages = {
    pending: messages.filter(m => m.status === 'pending'),
    sent: messages.filter(m => m.status === 'sent'),
    cancelled: messages.filter(m => m.status === 'cancelled'),
    failed: messages.filter(m => m.status === 'failed')
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-6 bg-gray-200 rounded w-1/4"></div>
            <div className="space-y-3">
              <div className="h-20 bg-gray-200 rounded"></div>
              <div className="h-20 bg-gray-200 rounded"></div>
              <div className="h-20 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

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

      {/* Header */}
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center">
            <Calendar className="h-5 w-5 mr-2" />
            Scheduled Messages
          </h2>
          <button
            onClick={fetchScheduledMessages}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            title="Refresh"
          >
            <RefreshCw className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          {messages.length === 0 ? (
            <div className="text-center py-12">
              <Clock className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No scheduled messages</h3>
              <p className="text-gray-500">Schedule your first message to get started.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Pending Messages */}
              {groupedMessages.pending.length > 0 && (
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                    <Clock className="h-5 w-5 text-yellow-500 mr-2" />
                    Pending ({groupedMessages.pending.length})
                  </h3>
                  <div className="space-y-4">
                    {groupedMessages.pending.map((message) => (
                      <div
                        key={message.id}
                        className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-2">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(message.status)}`}>
                                {getStatusIcon(message.status)}
                                <span className="ml-1">{getStatusText(message.status)}</span>
                              </span>
                              <span className="text-sm text-gray-600 flex items-center">
                                <Hash className="h-4 w-4 mr-1" />
                                {message.channelName}
                              </span>
                            </div>
                            
                            <p className="text-gray-900 mb-2">{message.message}</p>
                            
                            <div className="text-sm text-gray-500">
                              Scheduled for: {format(new Date(message.scheduledTime), 'EEEE, MMMM dd, yyyy at HH:mm')}
                              {isPast(new Date(message.scheduledTime)) && (
                                <span className="text-red-600 ml-2">(Overdue)</span>
                              )}
                            </div>
                          </div>
                          
                          <button
                            onClick={() => handleCancelMessage(message.id!)}
                            disabled={cancellingId === message.id}
                            className="ml-4 p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                            title="Cancel message"
                          >
                            {cancellingId === message.id ? (
                              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-red-600"></div>
                            ) : (
                              <X className="h-5 w-5" />
                            )}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Sent Messages */}
              {groupedMessages.sent.length > 0 && (
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                    <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                    Sent ({groupedMessages.sent.length})
                  </h3>
                  <div className="space-y-4">
                    {groupedMessages.sent.map((message) => (
                      <div
                        key={message.id}
                        className="border border-gray-200 rounded-lg p-4 bg-green-50"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-2">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(message.status)}`}>
                                {getStatusIcon(message.status)}
                                <span className="ml-1">{getStatusText(message.status)}</span>
                              </span>
                              <span className="text-sm text-gray-600 flex items-center">
                                <Hash className="h-4 w-4 mr-1" />
                                {message.channelName}
                              </span>
                            </div>
                            
                            <p className="text-gray-900 mb-2">{message.message}</p>
                            
                            <div className="text-sm text-gray-500">
                              Sent: {format(new Date(message.scheduledTime), 'EEEE, MMMM dd, yyyy at HH:mm')}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Failed Messages */}
              {groupedMessages.failed.length > 0 && (
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                    <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
                    Failed ({groupedMessages.failed.length})
                  </h3>
                  <div className="space-y-4">
                    {groupedMessages.failed.map((message) => (
                      <div
                        key={message.id}
                        className="border border-red-200 rounded-lg p-4 bg-red-50"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-2">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(message.status)}`}>
                                {getStatusIcon(message.status)}
                                <span className="ml-1">{getStatusText(message.status)}</span>
                              </span>
                              <span className="text-sm text-gray-600 flex items-center">
                                <Hash className="h-4 w-4 mr-1" />
                                {message.channelName}
                              </span>
                            </div>
                            
                            <p className="text-gray-900 mb-2">{message.message}</p>
                            
                            <div className="text-sm text-gray-500">
                              Failed at: {format(new Date(message.scheduledTime), 'EEEE, MMMM dd, yyyy at HH:mm')}
                              {message.errorMessage && (
                                <div className="text-red-600 mt-1">
                                  Error: {message.errorMessage}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Cancelled Messages */}
              {groupedMessages.cancelled.length > 0 && (
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                    <XCircle className="h-5 w-5 text-red-500 mr-2" />
                    Cancelled ({groupedMessages.cancelled.length})
                  </h3>
                  <div className="space-y-4">
                    {groupedMessages.cancelled.map((message) => (
                      <div
                        key={message.id}
                        className="border border-gray-200 rounded-lg p-4 bg-gray-50 opacity-75"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-2">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(message.status)}`}>
                                {getStatusIcon(message.status)}
                                <span className="ml-1">{getStatusText(message.status)}</span>
                              </span>
                              <span className="text-sm text-gray-600 flex items-center">
                                <Hash className="h-4 w-4 mr-1" />
                                {message.channelName}
                              </span>
                            </div>
                            
                            <p className="text-gray-900 mb-2 line-through">{message.message}</p>
                            
                            <div className="text-sm text-gray-500">
                              Was scheduled for: {format(new Date(message.scheduledTime), 'EEEE, MMMM dd, yyyy at HH:mm')}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}