import React from 'react';
import { MessageSquare, Settings } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <MessageSquare className="h-8 w-8 text-primary-600" />
          <div>
            <h1 className="text-xl font-semibold text-gray-900">MCP Chat</h1>
            <p className="text-sm text-gray-500">AI Assistant with MCP Server Integration</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
            <Settings className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
};