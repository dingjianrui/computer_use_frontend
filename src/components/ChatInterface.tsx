import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage, ChatState, RunTaskRequest } from '../types';
import { generateSessionId, generateMessageId, sendTaskRequest } from '../utils/api';
import MessageBubble from './MessageBubble';
import ChatInput from './ChatInput';
import InterruptionDialog from './InterruptionDialog';
import ScreenshotModal from './ScreenshotModal';
import { Send, Plus, X, Camera, AlertCircle } from 'lucide-react';

const ChatInterface: React.FC = () => {
  const [chatState, setChatState] = useState<ChatState>({
    currentSession: {
      id: generateSessionId(),
      created_at: new Date().toISOString(),
      active: true,
      messages: [],
    },
    isConnected: true,
    isLoading: false,
    inputValue: '',
  });

  const [showInterruptDialog, setShowInterruptDialog] = useState(false);
  const [interruptMessage, setInterruptMessage] = useState('');
  const [currentInterruptedMessage, setCurrentInterruptedMessage] = useState<ChatMessage | null>(null);
  const [screenshotModal, setScreenshotModal] = useState<{
    isOpen: boolean;
    screenshot: string;
    messageId?: string;
  }>({ isOpen: false, screenshot: '' });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Handle streaming SSE messages
  const handleStreamingMessage = (responseData: any) => {
    if (responseData) {
      const messageId = generateMessageId();
      const newMessage: ChatMessage = {
        id: messageId,
        type: responseData.status === 'error' ? 'error' : responseData.status === 'interrupted' ? 'interrupted' : 'bot',
        content: responseData.summary || responseData.message || responseData.content || 'Task update',
        timestamp: responseData.timestamp || new Date().toISOString(),
        screenshot: responseData.screenshot,
        error_message: responseData.error_message,
        session_id: responseData.session_id || chatState.currentSession.id,
      };

      // Handle interruption
      if (responseData.status === 'interrupted') {
        setCurrentInterruptedMessage(newMessage);
        setInterruptMessage(responseData.summary || 'Task has been interrupted');
        setShowInterruptDialog(true);
      }

      // Add message to chat history in real-time
      setChatState(prev => ({
        ...prev,
        currentSession: {
          ...prev.currentSession,
          messages: [...prev.currentSession.messages, newMessage],
        },
        // Keep loading state until we receive a completion signal
        isLoading: responseData.status !== 'completed' && responseData.status !== 'error' && responseData.status !== 'interrupted',
      }));
    }
  };

  // Handle stream completion
  const handleStreamComplete = () => {
    setChatState(prev => ({ ...prev, isLoading: false }));
  };

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatState.currentSession.messages]);

  // Handle message submission
  const handleSubmitMessage = async (message: string) => {
    if (!message.trim() || chatState.isLoading) return;

    const userMessageId = generateMessageId();
    const userMessage: ChatMessage = {
      id: userMessageId,
      type: 'user',
      content: message.trim(),
      timestamp: new Date().toISOString(),
      session_id: chatState.currentSession.id,
    };

    // Add user message to chat
    setChatState(prev => ({
      ...prev,
      currentSession: {
        ...prev.currentSession,
        messages: [...prev.currentSession.messages, userMessage],
      },
      isLoading: true,
      inputValue: '',
    }));

    // Send request to backend with streaming support
    try {
      const request: RunTaskRequest = {
        task: message.trim(),
        session_id: chatState.currentSession.id,
        is_interrupt_feedback: false,
      };

      // Send request with streaming callback
      await sendTaskRequest(request, handleStreamingMessage);
      
      // Handle stream completion
      handleStreamComplete();
    } catch (error) {
      console.error('Failed to send message:', error);
      
      // Add error message to chat
      const errorMessageId = generateMessageId();
      const errorMessage: ChatMessage = {
        id: errorMessageId,
        type: 'error',
        content: 'Failed to send message to server',
        timestamp: new Date().toISOString(),
        error_message: error instanceof Error ? error.message : 'Unknown error',
        session_id: chatState.currentSession.id,
      };

      setChatState(prev => ({
        ...prev,
        currentSession: {
          ...prev.currentSession,
          messages: [...prev.currentSession.messages, errorMessage],
        },
        isLoading: false,
      }));
    }
  };

  // Handle interruption dialog actions
  const handleInterruptConfirm = async () => {
    setShowInterruptDialog(false);
    setCurrentInterruptedMessage(null);
    setChatState(prev => ({ ...prev, isLoading: false }));
  };

  const handleInterruptResume = async () => {
    // Close dialog immediately when resume button is clicked
    setShowInterruptDialog(false);
    setCurrentInterruptedMessage(null);
    
    if (currentInterruptedMessage) {
      try {
        const request: RunTaskRequest = {
          task: 'resume',
          session_id: chatState.currentSession.id,
          is_interrupt_feedback: true,
        };

        setChatState(prev => ({ ...prev, isLoading: true }));
        await sendTaskRequest(request, handleStreamingMessage);
        handleStreamComplete();
      } catch (error) {
        console.error('Failed to resume task:', error);
        setChatState(prev => ({ ...prev, isLoading: false }));
      }
    }
  };

  // Handle screenshot modal
  const handleScreenshotClick = (screenshot: string, messageId?: string) => {
    setScreenshotModal({
      isOpen: true,
      screenshot,
      messageId,
    });
  };

  const handleCloseScreenshotModal = () => {
    setScreenshotModal({ isOpen: false, screenshot: '' });
  };

  // Handle new session
  const handleNewSession = () => {
    setChatState({
      currentSession: {
        id: generateSessionId(),
        created_at: new Date().toISOString(),
        active: true,
        messages: [],
      },
      isConnected: true,
      isLoading: false,
      inputValue: '',
    });
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold text-gray-900">
                AI Assistant Chat
              </h1>
              <p className="text-sm text-gray-500">
                Session: {chatState.currentSession.id.slice(-8)}
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              {/* New Session Button */}
              <button
                onClick={handleNewSession}
                className="px-3 py-1 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors text-sm"
              >
                New Session
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Messages Container */}
      <div 
        ref={chatContainerRef}
        className="flex-1 overflow-y-auto px-4 py-6"
      >
        <div className="max-w-4xl mx-auto">
          {chatState.currentSession.messages.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Welcome to AI Assistant
              </h3>
              <p className="text-gray-600 max-w-md mx-auto">
                Start a conversation by typing a message below. The assistant can help you with various tasks and will provide real-time updates.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {chatState.currentSession.messages.map((message) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  onScreenshotClick={(screenshot) => handleScreenshotClick(screenshot, message.id)}
                />
              ))}
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Chat Input */}
      <ChatInput
        value={chatState.inputValue}
        onChange={(value) => setChatState(prev => ({ ...prev, inputValue: value }))}
        onSubmit={handleSubmitMessage}
        disabled={chatState.isLoading}
      />

      {/* Interruption Dialog */}
      <InterruptionDialog
        isOpen={showInterruptDialog}
        onConfirm={handleInterruptConfirm}
        onResume={handleInterruptResume}
        message={interruptMessage}
      />

      {/* Screenshot Modal */}
      <ScreenshotModal
        isOpen={screenshotModal.isOpen}
        onClose={handleCloseScreenshotModal}
        screenshot={screenshotModal.screenshot}
        messageId={screenshotModal.messageId}
      />
    </div>
  );
};

export default ChatInterface;