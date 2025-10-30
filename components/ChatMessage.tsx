import React, { useState } from 'react';
import { Message, Role } from '../types';
import BotIcon from './icons/BotIcon';
import UserIcon from './icons/UserIcon';
import CopyIcon from './icons/CopyIcon';
import CheckIcon from './icons/CheckIcon';

interface ChatMessageProps {
  message: Message;
  isStreaming: boolean;
}

const TypingIndicator = () => (
  <div className="flex items-center space-x-1">
    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
  </div>
);

const ChatMessage: React.FC<ChatMessageProps> = ({ message, isStreaming }) => {
  const [isCopied, setIsCopied] = useState(false);
  const isUser = message.role === Role.USER;
  const showTypingIndicator = isStreaming && message.role === Role.MODEL && message.text.length === 0;

  const handleCopy = () => {
    if (isCopied || !message.text) return;
    navigator.clipboard.writeText(message.text).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000); // Reset icon after 2 seconds
    }).catch(err => {
      console.error('Failed to copy text: ', err);
    });
  };

  return (
    <div className={`flex items-start gap-3 md:gap-4 ${isUser ? 'justify-end' : ''}`} role="article">
      {!isUser && (
        <div
          className="flex-shrink-0 w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-br from-purple-600 to-blue-500 flex items-center justify-center shadow-md"
          role="img"
          aria-label="Bot's avatar"
        >
          <BotIcon className="w-5 h-5 md:w-6 md:h-6 text-white" />
        </div>
      )}
      <div className="relative group">
        <div
          className={`max-w-xs md:max-w-md lg:max-w-2xl px-4 py-3 rounded-2xl shadow-md break-words ${
            isUser
              ? 'bg-blue-700 rounded-br-none'
              : 'bg-gray-700 rounded-bl-none'
          }`}
        >
          {showTypingIndicator ? (
            <TypingIndicator />
          ) : (
            <p className="text-white whitespace-pre-wrap">
              {message.text}
              {isStreaming && message.role === Role.MODEL && (
                <span className="inline-block w-1 h-4 ml-1 bg-white animate-pulse" aria-hidden="true" />
              )}
            </p>
          )}
        </div>
         {message.text && !showTypingIndicator && (
          <button
            onClick={handleCopy}
            className={`absolute p-1.5 rounded-full text-gray-300 bg-gray-800/60 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-blue-500 disabled:opacity-50
              ${isUser ? 'bottom-2 left-2' : 'bottom-2 right-2'}
            `}
            aria-label={isCopied ? "Copied" : "Copy message"}
            disabled={isCopied}
          >
            {isCopied ? (
              <CheckIcon className="w-4 h-4 text-green-400" />
            ) : (
              <CopyIcon className="w-4 h-4" />
            )}
          </button>
        )}
      </div>
       {isUser && (
        <div
          className="flex-shrink-0 w-8 h-8 md:w-10 md:h-10 rounded-full bg-gray-600 flex items-center justify-center shadow-md"
          role="img"
          aria-label="Your avatar"
        >
          <UserIcon className="w-5 h-5 md:w-6 md:h-6 text-gray-300" />
        </div>
      )}
    </div>
  );
};

export default ChatMessage;
