import { ChatMessage, MCPServer, AgentResponse } from '../../../shared/types';
import OpenAI from 'openai';

export class AgentService {
  private openai: OpenAI | null = null;

  constructor() {
    // Initialize OpenAI client if API key is provided
    const apiKey = process.env.OPENAI_API_KEY;
    if (apiKey) {
      this.openai = new OpenAI({ apiKey });
    } else {
      console.log('No OpenAI API key provided, using fallback responses');
      this.openai = null;
    }
  }

  async processMessage(
    message: string,
    activeMCPServers: MCPServer[],
    conversationHistory: ChatMessage[]
  ): Promise<AgentResponse> {
    try {
      // Use the Python agent service for real MCP integration
      const agentServiceUrl = process.env.AGENT_SERVICE_URL || 'http://localhost:8000';
      
      const requestBody = {
        message,
        active_mcp_servers: activeMCPServers.map(server => ({
          id: server.id,
          name: server.name,
          description: server.description,
          category: server.category,
          tags: server.tags,
          capabilities: server.capabilities,
          installation: server.installation
        })),
        conversation_history: conversationHistory.slice(-5).map(msg => ({
          id: msg.id,
          role: msg.role,
          content: msg.content,
          timestamp: msg.timestamp.toISOString()
        }))
      };

      console.log(`Calling agent service at ${agentServiceUrl}/process`);
      
      const response = await fetch(`${agentServiceUrl}/process`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new Error(`Agent service responded with status: ${response.status}`);
      }

      const agentResponse = await response.json() as any;
      
      return {
        message: agentResponse.message,
        toolCalls: agentResponse.tool_calls || [],
        reasoning: agentResponse.reasoning
      };
    } catch (error) {
      console.error('Error calling agent service:', error);
      // Fallback to local response
      return this.getFallbackResponse(message, activeMCPServers);
    }
  }

  private getFallbackResponse(message: string, activeMCPServers: MCPServer[]): AgentResponse {
    const messageLower = message.toLowerCase();
    let response = '';
    
    // Intelligent responses based on message content
    if (messageLower.includes('hello') || messageLower.includes('hi') || messageLower.includes('hey')) {
      response = "Hello! I'm your MCP Chat Assistant. I can help you find and use MCP servers for various tasks. What would you like to work on today?";
    } else if (messageLower.includes('file') || messageLower.includes('document')) {
      response = "For file operations, I recommend the **Filesystem** MCP server. It provides secure file operations like reading, writing, and managing files and directories.";
    } else if (messageLower.includes('database') || messageLower.includes('sql') || messageLower.includes('data')) {
      response = "For database operations, you have several great options:\n- **PostgreSQL** server for advanced database operations\n- **SQLite** server for local database management\n- **Redis** server for caching and key-value storage";
    } else if (messageLower.includes('search') || messageLower.includes('web') || messageLower.includes('google')) {
      response = "For web searching, I recommend:\n- **Web Search** server for general web searches\n- **Brave Search** server for privacy-focused searching\nBoth can help you find information across the internet.";
    } else if (messageLower.includes('github') || messageLower.includes('git') || messageLower.includes('code')) {
      response = "For development work, the **GitHub** MCP server is perfect! It provides comprehensive GitHub integration including repository management, issue tracking, and code search capabilities.";
    } else if (messageLower.includes('email') || messageLower.includes('mail')) {
      response = "The **Email** MCP server can help you manage email communications. It supports sending emails, reading your inbox, and organizing messages across different providers.";
    } else if (messageLower.includes('docker') || messageLower.includes('container')) {
      response = "For containerization, the **Docker** MCP server is excellent! It helps you manage containers, build images, and handle containerized applications efficiently.";
    } else if (messageLower.includes('calendar') || messageLower.includes('schedule') || messageLower.includes('meeting')) {
      response = "The **Calendar** MCP server can help you manage your schedule! It can create events, find free time slots, and organize your meetings.";
    } else {
      response = `I understand you're asking about: "${message}"\n\nLet me help you find the right MCP servers for your needs. Based on your query, you might find these useful:`;
      
      // Suggest relevant servers based on keywords
      const suggestions = [];
      if (messageLower.includes('manage') || messageLower.includes('organize')) {
        suggestions.push('Notion for organizing information', 'Calendar for scheduling');
      }
      if (messageLower.includes('deploy') || messageLower.includes('server')) {
        suggestions.push('Docker for containerization', 'Kubernetes for orchestration');
      }
      if (suggestions.length > 0) {
        response += '\n- ' + suggestions.join('\n- ');
      }
    }
    
    if (activeMCPServers.length > 0) {
      const serverNames = activeMCPServers.map(s => s.name).join(', ');
      response += `\n\n✅ **Active MCP Servers:** ${serverNames}\nI can now use these servers to help with your tasks!`;
    } else {
      response += '\n\n💡 **Tip:** Add MCP servers from the sidebar to unlock more capabilities!';
    }
    
    response += '\n\n*🤖 Demo Mode - Configure OpenAI API key for full functionality*';
    
    return {
      message: response,
      toolCalls: []
    };
  }


}