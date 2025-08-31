import React, { useState, useEffect } from 'react';
import { useChat } from '../contexts/ChatContext';
import { MCPServer } from '../../../shared/types';
import { mcpApi } from '../services/api';
import { MCPServerCard } from './MCPServerCard';
import { Search, Server, Plus, RefreshCw } from 'lucide-react';

export const MCPServerSidebar: React.FC = () => {
  const { currentSession } = useChat();
  const [allServers, setAllServers] = useState<MCPServer[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredServers, setFilteredServers] = useState<MCPServer[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    loadAllServers();
  }, []);

  useEffect(() => {
    if (searchQuery.trim()) {
      const filtered = allServers.filter(server =>
        server.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        server.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        server.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        server.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
      setFilteredServers(filtered);
    } else {
      setFilteredServers(allServers);
    }
  }, [searchQuery, allServers]);

  const loadAllServers = async () => {
    try {
      setIsLoading(true);
      const response = await mcpApi.getAllServers();
      setAllServers(response.servers);
    } catch (error) {
      console.error('Failed to load MCP servers:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshServers = async () => {
    try {
      setIsRefreshing(true);
      const response = await mcpApi.refreshServers();
      setAllServers(response.servers);
      console.log(`Refreshed ${response.count} servers from external sources`);
    } catch (error) {
      console.error('Failed to refresh MCP servers:', error);
    } finally {
      setIsRefreshing(false);
    }
  };

  const activeServerIds = currentSession?.activeMCPServers.map(s => s.id) || [];
  const availableServers = filteredServers.filter(server => !activeServerIds.includes(server.id));

  return (
    <div className="w-80 bg-white border-l border-gray-200 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <Server className="h-5 w-5 text-gray-600" />
            <h2 className="font-semibold text-gray-900">MCP Servers</h2>
          </div>
          <button
            onClick={refreshServers}
            disabled={isRefreshing}
            className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg disabled:opacity-50"
            title="Refresh servers from glama.ai"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
        
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search servers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
          />
        </div>
      </div>

      {/* Active Servers */}
      {currentSession && currentSession.activeMCPServers.length > 0 && (
        <div className="p-4 border-b border-gray-200">
          <h3 className="text-sm font-medium text-gray-900 mb-3">Active Servers</h3>
          <div className="space-y-2">
            {currentSession.activeMCPServers.map((server) => (
              <MCPServerCard 
                key={server.id} 
                server={server} 
                isActive 
                showRemoveButton 
              />
            ))}
          </div>
        </div>
      )}

      {/* Available Servers */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-medium text-gray-900">Available Servers</h3>
          <span className="text-xs text-gray-500">
            {availableServers.length} servers
          </span>
        </div>
        
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"></div>
          </div>
        ) : availableServers.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Plus className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No servers found</p>
          </div>
        ) : (
          <div className="space-y-2">
            {availableServers.map((server) => (
              <MCPServerCard 
                key={server.id} 
                server={server} 
                showAddButton 
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};