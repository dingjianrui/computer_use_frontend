import React, { useState, KeyboardEvent } from 'react';
import { ChatInputProps } from '../types';
import { Send, Loader2 } from 'lucide-react';

const ChatInput: React.FC<ChatInputProps> = ({ value, onChange, onSubmit, disabled }) => {
  const [isComposing, setIsComposing] = useState(false);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    // Handle Enter key submission (but not when composing IME input)
    if (e.key === 'Enter' && !e.shiftKey && !isComposing) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleSubmit = () => {
    const trimmedValue = value.trim();
    if (trimmedValue && !disabled) {
      onSubmit(trimmedValue);
    }
  };

  const handleCompositionStart = () => {
    setIsComposing(true);
  };

  const handleCompositionEnd = () => {
    setIsComposing(false);
  };

  return (
    <div className="border-t bg-white p-4">
      <div className="flex items-center gap-3 max-w-4xl mx-auto">
        {/* Text Input */}
        <div className="flex-1 relative">
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            onCompositionStart={handleCompositionStart}
            onCompositionEnd={handleCompositionEnd}
            placeholder={disabled ? "Processing..." : "Type your message here... (Press Enter to send, Shift+Enter for new line)"}
            disabled={disabled}
            className={`w-full px-4 py-3 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 ${
              disabled ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'
            }`}
            rows={1}
            style={{
              minHeight: '48px',
              maxHeight: '120px',
              height: 'auto',
            }}
            onInput={(e) => {
              const target = e.target as HTMLTextAreaElement;
              target.style.height = 'auto';
              target.style.height = `${Math.min(target.scrollHeight, 120)}px`;
            }}
          />
          
          {/* Character count indicator */}
          {value.length > 0 && (
            <div className="absolute bottom-1 right-2 text-xs text-gray-400">
              {value.length}
            </div>
          )}
        </div>

        {/* Send Button */}
        <button
          onClick={handleSubmit}
          disabled={disabled || !value.trim()}
          className={`flex items-center justify-center w-12 h-12 rounded-lg transition-all duration-200 ${
            disabled || !value.trim()
              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
              : 'bg-blue-500 text-white hover:bg-blue-600 active:bg-blue-700 shadow-md hover:shadow-lg'
          }`}
          title={disabled ? "Processing..." : "Send message (Enter)"}
        >
          {disabled ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Send className="w-5 h-5" />
          )}
        </button>
      </div>

      {/* Help text */}
      <div className="text-xs text-gray-500 mt-2 text-center">
        Press <kbd className="px-1 py-0.5 bg-gray-100 rounded text-xs">Enter</kbd> to send, 
        <kbd className="px-1 py-0.5 bg-gray-100 rounded text-xs">Shift</kbd> + 
        <kbd className="px-1 py-0.5 bg-gray-100 rounded text-xs">Enter</kbd> for new line
      </div>
    </div>
  );
};

export default ChatInput;