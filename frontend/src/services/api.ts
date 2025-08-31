import axios from 'axios';
import { ChatSession, MCPServer, MCPRecommendationRequest, MCPRecommendationResponse } from '../../../shared/types';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const chatApi = {
  createSession: async (): Promise<{ session: ChatSession }> => {
    const response = await api.post('/chat/sessions');
    return response.data;
  },

  getSession: async (sessionId: string): Promise<{ session: ChatSession }> => {
    const response = await api.get(`/chat/sessions/${sessionId}`);
    return response.data;
  },

  sendMessage: async (
    sessionId: string,
    message: string,
    mcpServers?: string[]
  ): Promise<{ session: ChatSession; response: any }> => {
    const response = await api.post(`/chat/sessions/${sessionId}/messages`, {
      message,
      mcpServers,
    });
    return response.data;
  },

  addMCPServer: async (sessionId: string, serverId: string): Promise<{ session: ChatSession }> => {
    const response = await api.post(`/chat/sessions/${sessionId}/mcp-servers`, {
      serverId,
    });
    return response.data;
  },

  removeMCPServer: async (sessionId: string, serverId: string): Promise<{ session: ChatSession }> => {
    const response = await api.delete(`/chat/sessions/${sessionId}/mcp-servers/${serverId}`);
    return response.data;
  },
};

export const mcpApi = {
  getAllServers: async (): Promise<{ servers: MCPServer[] }> => {
    const response = await api.get('/mcp/servers');
    return response.data;
  },

  getServer: async (serverId: string): Promise<{ server: MCPServer }> => {
    const response = await api.get(`/mcp/servers/${serverId}`);
    return response.data;
  },

  searchServers: async (query: string): Promise<{ servers: MCPServer[]; query: string }> => {
    const response = await api.get(`/mcp/search?q=${encodeURIComponent(query)}`);
    return response.data;
  },

  recommendServers: async (request: MCPRecommendationRequest): Promise<MCPRecommendationResponse> => {
    const response = await api.post('/mcp/recommend', request);
    return response.data;
  },

  refreshServers: async (): Promise<{ message: string; count: number; servers: MCPServer[] }> => {
    const response = await api.post('/mcp/refresh');
    return response.data;
  },
};