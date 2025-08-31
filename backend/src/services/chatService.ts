import { v4 as uuidv4 } from 'uuid';
import { ChatSession, ChatMessage, MCPServer, AgentResponse } from '../../../shared/types';
import { MCPService } from './mcpService';
import { AgentService } from './agentService';

export class ChatService {
  private sessions: Map<string, ChatSession> = new Map();
  private mcpService = new MCPService();
  private agentService: AgentService | null = null;

  async createSession(): Promise<ChatSession> {
    const session: ChatSession = {
      id: uuidv4(),
      messages: [],
      activeMCPServers: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.sessions.set(session.id, session);
    return session;
  }

  async getSession(sessionId: string): Promise<ChatSession | null> {
    return this.sessions.get(sessionId) || null;
  }

  async sendMessage(
    sessionId: string, 
    messageContent: string, 
    suggestedMCPServers?: string[]
  ): Promise<{ session: ChatSession; response: AgentResponse }> {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }

    // Add user message
    const userMessage: ChatMessage = {
      id: uuidv4(),
      role: 'user',
      content: messageContent,
      timestamp: new Date()
    };
    session.messages.push(userMessage);

    // Get MCP recommendations if needed
    let recommendedServers: MCPServer[] = [];
    if (suggestedMCPServers && suggestedMCPServers.length > 0) {
      recommendedServers = await Promise.all(
        suggestedMCPServers.map(async (serverId) => {
          const server = await this.mcpService.getServerById(serverId);
          return server;
        })
      ).then(servers => servers.filter(Boolean) as MCPServer[]);
    } else {
      // Auto-recommend based on message content
      const recommendation = await this.mcpService.recommendServers({
        userQuery: messageContent,
        maxRecommendations: 3
      });
      recommendedServers = recommendation.recommendations;
    }

    // Get agent response
    if (!this.agentService) {
      this.agentService = new AgentService();
    }
    const agentResponse = await this.agentService.processMessage(
      messageContent,
      session.activeMCPServers,
      session.messages.slice(-5) // Last 5 messages for context
    );

    // Add assistant message
    const assistantMessage: ChatMessage = {
      id: uuidv4(),
      role: 'assistant',
      content: agentResponse.message,
      timestamp: new Date(),
      mcpServers: recommendedServers.length > 0 ? recommendedServers : undefined
    };
    session.messages.push(assistantMessage);

    session.updatedAt = new Date();
    this.sessions.set(sessionId, session);

    return {
      session,
      response: {
        ...agentResponse,
        mcpServers: recommendedServers
      }
    };
  }

  async addMCPServer(sessionId: string, serverId: string): Promise<ChatSession> {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }

    const server = await this.mcpService.getServerById(serverId);
    if (!server) {
      throw new Error('MCP server not found');
    }

    // Check if server is already added
    if (!session.activeMCPServers.find(s => s.id === serverId)) {
      session.activeMCPServers.push(server);
      session.updatedAt = new Date();
      
      // Add system message about server addition
      const systemMessage: ChatMessage = {
        id: uuidv4(),
        role: 'system',
        content: `Added ${server.name} MCP server to this session. You can now use its capabilities: ${server.capabilities.join(', ')}.`,
        timestamp: new Date()
      };
      session.messages.push(systemMessage);
    }

    this.sessions.set(sessionId, session);
    return session;
  }

  async removeMCPServer(sessionId: string, serverId: string): Promise<ChatSession> {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }

    const serverIndex = session.activeMCPServers.findIndex(s => s.id === serverId);
    if (serverIndex !== -1) {
      const removedServer = session.activeMCPServers.splice(serverIndex, 1)[0];
      session.updatedAt = new Date();
      
      // Add system message about server removal
      const systemMessage: ChatMessage = {
        id: uuidv4(),
        role: 'system',
        content: `Removed ${removedServer.name} MCP server from this session.`,
        timestamp: new Date()
      };
      session.messages.push(systemMessage);
    }

    this.sessions.set(sessionId, session);
    return session;
  }
}