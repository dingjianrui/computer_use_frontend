import React from 'react';
import { MessageBubbleProps } from '../types';
import { formatTimestamp, isValidBase64Image } from '../utils/api';
import { AlertCircle, User, Bot, Clock } from 'lucide-react';

const MessageBubble: React.FC<MessageBubbleProps> = ({ message, onScreenshotClick }) => {
  const isUserMessage = message.type === 'user';
  const isErrorMessage = message.type === 'error';
  const isInterruptedMessage = message.type === 'interrupted';

  const getMessageIcon = () => {
    switch (message.type) {
      case 'user':
        return <User className="w-4 h-4" />;
      case 'bot':
        return <Bot className="w-4 h-4" />;
      case 'error':
      case 'interrupted':
        return <AlertCircle className="w-4 h-4" />;
      default:
        return <Bot className="w-4 h-4" />;
    }
  };

  const getMessageStyles = () => {
    if (isUserMessage) {
      return 'bg-blue-500 text-white ml-auto';
    }
    if (isErrorMessage) {
      return 'bg-red-100 text-red-800 border border-red-200';
    }
    if (isInterruptedMessage) {
      return 'bg-yellow-100 text-yellow-800 border border-yellow-200';
    }
    return 'bg-gray-100 text-gray-800';
  };

  const getIconStyles = () => {
    if (isUserMessage) {
      return 'text-blue-100';
    }
    if (isErrorMessage) {
      return 'text-red-600';
    }
    if (isInterruptedMessage) {
      return 'text-yellow-600';
    }
    return 'text-gray-600';
  };

  const handleScreenshotClick = () => {
    if (message.screenshot && onScreenshotClick) {
      onScreenshotClick(message.screenshot);
    }
  };

  return (
    <div className={`flex items-start gap-3 mb-4 ${isUserMessage ? 'flex-row-reverse' : ''}`}>
      {/* Avatar */}
      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
        isUserMessage ? 'bg-blue-500' : isErrorMessage ? 'bg-red-500' : isInterruptedMessage ? 'bg-yellow-500' : 'bg-gray-500'
      }`}>
        <div className={getIconStyles()}>
          {getMessageIcon()}
        </div>
      </div>

      {/* Message Content */}
      <div className={`max-w-xs lg:max-w-md xl:max-w-lg`}>
        <div className={`rounded-lg px-4 py-2 ${getMessageStyles()}`}>
          {/* Main message content */}
          <div className="text-sm whitespace-pre-wrap break-words">
            {message.content}
          </div>

          {/* Error message display */}
          {message.error_message && (
            <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-700">
              <strong>Error:</strong> {message.error_message}
            </div>
          )}

          {/* Screenshot display */}
          {message.screenshot && isValidBase64Image(message.screenshot) && (
            <div className="mt-2">
              <img
                src={message.screenshot.startsWith('data:') ? message.screenshot : `data:image/png;base64,${message.screenshot}`}
                alt="Screenshot"
                className="max-w-full h-auto rounded cursor-pointer hover:opacity-80 transition-opacity"
                onClick={handleScreenshotClick}
                style={{ maxHeight: '200px' }}
              />
              <p className="text-xs mt-1 opacity-70">Click to view full size</p>
            </div>
          )}
        </div>

        {/* Timestamp */}
        <div className={`flex items-center gap-1 mt-1 text-xs text-gray-500 ${
          isUserMessage ? 'justify-end' : 'justify-start'
        }`}>
          <Clock className="w-3 h-3" />
          <span>{formatTimestamp(message.timestamp)}</span>
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;