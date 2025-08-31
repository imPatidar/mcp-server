import React from 'react';
import { MCPServer } from '../../../shared/types';
import { useChat } from '../contexts/ChatContext';
import { Plus, X, ExternalLink, Tag } from 'lucide-react';

interface MCPServerCardProps {
  server: MCPServer;
  isActive?: boolean;
  showAddButton?: boolean;
  showRemoveButton?: boolean;
}

export const MCPServerCard: React.FC<MCPServerCardProps> = ({
  server,
  isActive = false,
  showAddButton = false,
  showRemoveButton = false,
}) => {
  const { addMCPServer, removeMCPServer } = useChat();

  const handleAdd = () => {
    addMCPServer(server.id);
  };

  const handleRemove = () => {
    removeMCPServer(server.id);
  };

  return (
    <div className={`border rounded-lg p-3 transition-colors ${
      isActive 
        ? 'border-primary-200 bg-primary-50' 
        : 'border-gray-200 bg-white hover:border-gray-300'
    }`}>
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-gray-900 text-sm truncate">{server.name}</h4>
          <p className="text-xs text-gray-600 mt-1 line-clamp-2">{server.description}</p>
        </div>
        
        <div className="flex items-center space-x-1 ml-2">
          {server.repository && (
            <a
              href={server.repository}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1 text-gray-400 hover:text-gray-600"
              title="View repository"
            >
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
          
          {showAddButton && (
            <button
              onClick={handleAdd}
              className="p-1 text-primary-600 hover:text-primary-700 hover:bg-primary-100 rounded"
              title="Add to session"
            >
              <Plus className="h-3 w-3" />
            </button>
          )}
          
          {showRemoveButton && (
            <button
              onClick={handleRemove}
              className="p-1 text-red-600 hover:text-red-700 hover:bg-red-100 rounded"
              title="Remove from session"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>
      
      <div className="flex items-center justify-between text-xs">
        <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full">
          {server.category}
        </span>
        
        {server.popularity && (
          <span className="text-gray-500">
            ★ {server.popularity}
          </span>
        )}
      </div>
      
      {server.tags.length > 0 && (
        <div className="flex items-center mt-2 space-x-1">
          <Tag className="h-3 w-3 text-gray-400" />
          <div className="flex flex-wrap gap-1">
            {server.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="text-xs text-gray-500 bg-gray-100 px-1 py-0.5 rounded"
              >
                {tag}
              </span>
            ))}
            {server.tags.length > 3 && (
              <span className="text-xs text-gray-400">
                +{server.tags.length - 3}
              </span>
            )}
          </div>
        </div>
      )}
      
      {server.capabilities.length > 0 && (
        <div className="mt-2">
          <p className="text-xs text-gray-500 mb-1">Capabilities:</p>
          <div className="text-xs text-gray-600">
            {server.capabilities.slice(0, 2).join(', ')}
            {server.capabilities.length > 2 && ` +${server.capabilities.length - 2} more`}
          </div>
        </div>
      )}
    </div>
  );
};