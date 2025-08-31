import React from 'react';
import { useChat } from '../contexts/ChatContext';
import { ChatMessages } from './ChatMessages';
import { ChatInput } from './ChatInput';
import { MCPServerSidebar } from './MCPServerSidebar';
import { LoadingSpinner } from './LoadingSpinner';

export const ChatInterface: React.FC = () => {
  const { currentSession, isLoading, error } = useChat();

  if (!currentSession) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="flex h-full">
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 mx-4 mt-4 rounded-lg">
            {error}
          </div>
        )}
        
        <div className="flex-1 flex flex-col min-h-0">
          <ChatMessages messages={currentSession.messages} />
        </div>
        
        <div className="border-t border-gray-200 p-4">
          <ChatInput disabled={isLoading} />
        </div>
      </div>

      {/* MCP Server Sidebar */}
      <MCPServerSidebar />
    </div>
  );
};