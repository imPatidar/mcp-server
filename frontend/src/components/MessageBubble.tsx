import React from 'react';
import { ChatMessage } from '../../../shared/types';
import { MCPServerCard } from './MCPServerCard';
import { User, Bot, Info } from 'lucide-react';

interface MessageBubbleProps {
  message: ChatMessage;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.role === 'user';
  const isSystem = message.role === 'system';

  if (isSystem) {
    return (
      <div className="flex items-center justify-center">
        <div className="bg-blue-50 border border-blue-200 rounded-lg px-3 py-2 text-sm text-blue-700 flex items-center space-x-2">
          <Info className="h-4 w-4" />
          <span>{message.content}</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-3xl ${isUser ? 'order-2' : 'order-1'}`}>
        <div className={`flex items-start space-x-3 ${isUser ? 'flex-row-reverse space-x-reverse' : ''}`}>
          <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
            isUser ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-600'
          }`}>
            {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
          </div>
          
          <div className="flex-1 space-y-3">
            <div className={`rounded-lg px-4 py-3 ${
              isUser 
                ? 'bg-primary-600 text-white' 
                : 'bg-white border border-gray-200 text-gray-900'
            }`}>
              <p className="text-sm whitespace-pre-wrap">{message.content}</p>
            </div>
            
            {message.mcpServers && message.mcpServers.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm text-gray-600 font-medium">Recommended MCP Servers:</p>
                <div className="grid gap-2">
                  {message.mcpServers.map((server) => (
                    <MCPServerCard key={server.id} server={server} showAddButton />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
        
        <div className={`text-xs text-gray-500 mt-1 ${isUser ? 'text-right' : 'text-left'}`}>
          {new Date(message.timestamp).toLocaleTimeString()}
        </div>
      </div>
    </div>
  );
};