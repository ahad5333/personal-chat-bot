import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI, Chat } from '@google/genai';
import { Message, Role } from './types';
import ChatHistory from './components/ChatHistory';
import ChatInput from './components/ChatInput';
import CopyHistoryIcon from './components/icons/CopyHistoryIcon';
import CheckIcon from './components/icons/CheckIcon';

const App: React.FC = () => {
  const [chatHistory, setChatHistory] = useState<Message[]>([
    {
      role: Role.MODEL,
      text: "Hello! I'm your personal AI assistant. How can I help you today?",
    },
  ]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isHistoryCopied, setIsHistoryCopied] = useState<boolean>(false);
  const chatRef = useRef<Chat | null>(null);

  useEffect(() => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      chatRef.current = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
          systemInstruction: 'You are a friendly and helpful personal assistant. Your responses should be informative, concise, and engaging.',
        },
      });
    } catch (error) {
      console.error("Failed to initialize Gemini AI:", error);
      setChatHistory(prev => [...prev, { role: Role.MODEL, text: "Error: Could not initialize the AI model. Please check the API key and configuration." }]);
    }
  }, []);

  const handleSendMessage = useCallback(async (userInput: string) => {
    if (!userInput.trim() || isLoading) return;

    setIsLoading(true);
    const userMessage: Message = { role: Role.USER, text: userInput };
    setChatHistory(prev => [...prev, userMessage]);

    const modelMessagePlaceholder: Message = { role: Role.MODEL, text: '' };
    setChatHistory(prev => [...prev, modelMessagePlaceholder]);

    try {
      if (!chatRef.current) {
        throw new Error("Chat session not initialized.");
      }
      const result = await chatRef.current.sendMessageStream({ message: userInput });

      let streamedText = '';
      for await (const chunk of result) {
        streamedText += chunk.text;
        setChatHistory(prev => {
          const newHistory = [...prev];
          newHistory[newHistory.length - 1] = { role: Role.MODEL, text: streamedText };
          return newHistory;
        });
      }
    } catch (error) {
      console.error("Error sending message:", error);
      const errorMessage = "Sorry, I encountered an error. Please try again.";
      setChatHistory(prev => {
        const newHistory = [...prev];
        newHistory[newHistory.length - 1] = { role: Role.MODEL, text: errorMessage };
        return newHistory;
      });
    } finally {
      setIsLoading(false);
    }
  }, [isLoading]);

  const handleCopyHistory = useCallback(() => {
    if (isHistoryCopied || chatHistory.length === 0) return;

    const formattedHistory = chatHistory
      .map(msg => {
        const prefix = msg.role === Role.USER ? 'You:' : 'AI:';
        return `${prefix}\n${msg.text}`;
      })
      .join('\n\n');

    navigator.clipboard.writeText(formattedHistory).then(() => {
      setIsHistoryCopied(true);
      setTimeout(() => setIsHistoryCopied(false), 2000);
    }).catch(err => {
      console.error("Failed to copy chat history: ", err);
    });
  }, [chatHistory, isHistoryCopied]);

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-white font-sans">
      <header className="relative flex items-center justify-center bg-gray-800/50 backdrop-blur-sm p-4 border-b border-gray-700 shadow-lg">
        <h1 className="text-xl md:text-2xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">
          Personal Chat Bot
        </h1>
        <div className="absolute right-4 top-1/2 -translate-y-1/2">
          <button
            onClick={handleCopyHistory}
            disabled={isHistoryCopied || chatHistory.length <= 1}
            className="p-2 rounded-full text-gray-300 hover:bg-gray-700/80 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-blue-500 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label={isHistoryCopied ? 'Chat history copied' : 'Copy chat history'}
            title={isHistoryCopied ? 'Copied!' : 'Copy chat history'}
          >
            {isHistoryCopied ? (
              <CheckIcon className="w-5 h-5 text-green-400" />
            ) : (
              <CopyHistoryIcon className="w-5 h-5" />
            )}
          </button>
        </div>
      </header>
      <main className="flex-1 overflow-hidden">
        <ChatHistory messages={chatHistory} isLoading={isLoading} />
      </main>
      <footer className="p-4 bg-gray-900/80 backdrop-blur-sm border-t border-gray-800">
        <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
      </footer>
    </div>
  );
};

export default App;