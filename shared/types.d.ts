export interface MCPServer {
    id: string;
    name: string;
    description: string;
    category: string;
    tags: string[];
    repository?: string;
    documentation?: string;
    installation: {
        command: string;
        args: string[];
    };
    capabilities: string[];
    useCase: string;
    popularity?: number;
}
export interface ChatMessage {
    id: string;
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp: Date;
    mcpServers?: MCPServer[];
}
export interface ChatSession {
    id: string;
    messages: ChatMessage[];
    activeMCPServers: MCPServer[];
    createdAt: Date;
    updatedAt: Date;
}
export interface MCPRecommendationRequest {
    userQuery: string;
    context?: string;
    maxRecommendations?: number;
}
export interface MCPRecommendationResponse {
    recommendations: MCPServer[];
    reasoning: string;
    confidence: number;
}
export interface AgentResponse {
    message: string;
    mcpServers?: MCPServer[];
    toolCalls?: any[];
}
//# sourceMappingURL=types.d.ts.map