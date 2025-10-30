import React, { useRef, useEffect } from 'react';
import { Message } from '../types';
import ChatMessage from './ChatMessage';

interface ChatHistoryProps {
  messages: Message[];
  isLoading: boolean;
}

const ChatHistory: React.FC<ChatHistoryProps> = ({ messages, isLoading }) => {
  const endOfMessagesRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const lastMessage = messages[messages.length - 1];
  const isModelTyping = isLoading && lastMessage?.role === 'user';

  return (
    <div
      className="h-full overflow-y-auto p-4 md:p-6 space-y-4"
      role="log"
      aria-live="polite"
      aria-atomic="false"
    >
      {messages.map((msg, index) => (
        <ChatMessage key={index} message={msg} isStreaming={isLoading && index === messages.length - 1} />
      ))}
      {isModelTyping && (
          <ChatMessage message={{role: 'model', text: ''}} isStreaming={true} />
      )}
      <div ref={endOfMessagesRef} />
    </div>
  );
};

export default ChatHistory;