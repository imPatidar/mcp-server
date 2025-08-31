from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import os
import json
import asyncio
import aiohttp
from dotenv import load_dotenv
import logging

load_dotenv()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="MCP Agent Service", version="1.0.0")

class MCPServer(BaseModel):
    id: str
    name: str
    description: str
    category: str
    tags: List[str]
    capabilities: List[str]
    installation: Optional[Dict[str, Any]] = None

class ChatMessage(BaseModel):
    id: str
    role: str
    content: str
    timestamp: str

class AgentRequest(BaseModel):
    message: str
    active_mcp_servers: List[MCPServer]
    conversation_history: List[ChatMessage]

class ToolCall(BaseModel):
    tool_name: str
    server_id: str
    parameters: Dict[str, Any]
    result: Optional[str] = None

class AgentResponse(BaseModel):
    message: str
    tool_calls: List[ToolCall] = []
    mcp_servers: List[MCPServer] = []
    reasoning: Optional[str] = None

class MCPAgentProcessor:
    def __init__(self):
        # MCP tool registry - will be populated with actual MCP server connections
        self.available_tools = {}
        self.mcp_connections = {}
    
    async def process_message(self, request: AgentRequest) -> AgentResponse:
        """
        Process user message with intelligent MCP server selection and tool usage
        """
        try:
            message = request.message.lower()
            active_servers = {server.id: server for server in request.active_mcp_servers}
            
            # Analyze user intent and determine required actions
            analysis = self.analyze_user_intent(request.message)
            
            # Plan tool usage based on intent and available servers
            planned_actions = self.plan_actions(analysis, active_servers)
            
            # Execute planned actions
            tool_calls = []
            results = []
            
            for action in planned_actions:
                if action['server_id'] in active_servers:
                    tool_call = await self.execute_tool_call(action)
                    tool_calls.append(tool_call)
                    if tool_call.result:
                        results.append(f"**{action['tool_name']}**: {tool_call.result}")
            
            # Generate intelligent response
            response_message = self.generate_response(request.message, analysis, results, active_servers)
            
            # Suggest additional MCP servers if needed
            suggested_servers = self.suggest_additional_servers(analysis, active_servers)
            
            return AgentResponse(
                message=response_message,
                tool_calls=tool_calls,
                mcp_servers=suggested_servers,
                reasoning=analysis.get('reasoning', '')
            )
            
        except Exception as e:
            logger.error(f"Error processing message: {str(e)}")
            return AgentResponse(
                message=f"I encountered an error processing your request: {str(e)}. Please try rephrasing your question.",
                tool_calls=[],
                mcp_servers=[]
            )
    
    def analyze_user_intent(self, message: str) -> Dict[str, Any]:
        """Analyze user message to understand intent and required actions"""
        message_lower = message.lower()
        
        intent = 'general'
        domain = 'general'
        actions = []
        confidence = 0.5
        
        # Intent detection
        if any(word in message_lower for word in ['read', 'open', 'show', 'display', 'get']):
            intent = 'retrieve'
            confidence += 0.2
        elif any(word in message_lower for word in ['create', 'write', 'make', 'build']):
            intent = 'create'
            confidence += 0.2
        elif any(word in message_lower for word in ['search', 'find', 'look']):
            intent = 'search'
            confidence += 0.3
        elif any(word in message_lower for word in ['update', 'modify', 'change', 'edit']):
            intent = 'update'
            confidence += 0.2
        
        # Domain detection
        if any(word in message_lower for word in ['file', 'document', 'folder', 'directory']):
            domain = 'filesystem'
            actions.extend(['read_file', 'list_directory'])
        elif any(word in message_lower for word in ['database', 'table', 'query', 'sql']):
            domain = 'database'
            actions.extend(['execute_query', 'get_schema'])
        elif any(word in message_lower for word in ['github', 'repository', 'repo', 'code']):
            domain = 'github'
            actions.extend(['search_repositories', 'get_repository_info'])
        elif any(word in message_lower for word in ['search', 'web', 'internet', 'google']):
            domain = 'web'
            actions.extend(['web_search'])
        
        reasoning = f"Detected {intent} intent in {domain} domain with {confidence:.1%} confidence"
        
        return {
            'intent': intent,
            'domain': domain,
            'actions': actions,
            'confidence': confidence,
            'reasoning': reasoning,
            'message': message
        }
    
    def plan_actions(self, analysis: Dict[str, Any], active_servers: Dict[str, MCPServer]) -> List[Dict[str, Any]]:
        """Plan specific tool calls based on analysis and available servers"""
        planned_actions = []
        
        domain = analysis['domain']
        intent = analysis['intent']
        message = analysis['message'].lower()
        
        # File operations
        if domain == 'filesystem' and 'filesystem' in active_servers:
            if intent == 'retrieve':
                if 'list' in message or 'directory' in message:
                    planned_actions.append({
                        'server_id': 'filesystem',
                        'tool_name': 'list_directory',
                        'parameters': {'path': '.'}
                    })
                else:
                    planned_actions.append({
                        'server_id': 'filesystem',
                        'tool_name': 'read_file',
                        'parameters': {'filename': 'example.txt'}
                    })
        
        # Database operations
        elif domain == 'database' and any(server in active_servers for server in ['postgres', 'sqlite']):
            server_id = 'postgres' if 'postgres' in active_servers else 'sqlite'
            if intent == 'retrieve':
                planned_actions.append({
                    'server_id': server_id,
                    'tool_name': 'list_tables',
                    'parameters': {}
                })
        
        # GitHub operations
        elif domain == 'github' and 'github' in active_servers:
            if intent == 'search':
                planned_actions.append({
                    'server_id': 'github',
                    'tool_name': 'search_repositories',
                    'parameters': {'query': 'mcp servers'}
                })
        
        # Web search
        elif domain == 'web' and 'web-search' in active_servers:
            if intent == 'search':
                planned_actions.append({
                    'server_id': 'web-search',
                    'tool_name': 'web_search',
                    'parameters': {'query': message}
                })
        
        return planned_actions
    
    async def execute_tool_call(self, action: Dict[str, Any]) -> ToolCall:
        """Execute a specific tool call using MCP integration"""
        server_id = action['server_id']
        tool_name = action['tool_name']
        parameters = action['parameters']
        
        try:
            # Use the new MCP integration method
            result = await self.execute_mcp_tool(server_id, tool_name, parameters)
            return ToolCall(
                tool_name=tool_name,
                server_id=server_id,
                parameters=parameters,
                result=result
            )
        except Exception as e:
            return ToolCall(
                tool_name=tool_name,
                server_id=server_id,
                parameters=parameters,
                result=f"Error executing {tool_name}: {str(e)}"
            )
    
    def generate_response(self, original_message: str, analysis: Dict[str, Any], results: List[str], active_servers: Dict[str, MCPServer]) -> str:
        """Generate intelligent response based on analysis and tool results"""
        
        response = f"I understand you want to {analysis['intent']} something related to {analysis['domain']}.\n\n"
        
        if results:
            response += "Here's what I found:\n\n"
            response += "\n".join(results)
            response += "\n\n"
        
        if active_servers:
            server_names = [server.name for server in active_servers.values()]
            response += f"I used these MCP servers: {', '.join(server_names)}\n\n"
        
        # Add contextual suggestions
        if analysis['domain'] == 'filesystem':
            response += "💡 **Tip**: You can ask me to read specific files, list directories, or create new files."
        elif analysis['domain'] == 'database':
            response += "💡 **Tip**: I can help you query tables, check schemas, or analyze your data."
        elif analysis['domain'] == 'github':
            response += "💡 **Tip**: I can search repositories, check issues, or help with code management."
        elif analysis['domain'] == 'web':
            response += "💡 **Tip**: I can search the web, extract content from pages, or find specific information."
        
        response += f"\n\n*Confidence: {analysis['confidence']:.1%} | Reasoning: {analysis['reasoning']}*"
        
        return response
    
    def suggest_additional_servers(self, analysis: Dict[str, Any], active_servers: Dict[str, MCPServer]) -> List[MCPServer]:
        """Suggest additional MCP servers that might be useful"""
        suggestions = []
        
        domain = analysis['domain']
        
        # Suggest complementary servers
        if domain == 'filesystem' and 'github' not in active_servers:
            suggestions.append(MCPServer(
                id='github',
                name='GitHub',
                description='For version control and code management',
                category='Development',
                tags=['github', 'git', 'code'],
                capabilities=['repository_management', 'issue_tracking']
            ))
        
        return suggestions[:2]  # Limit to 2 suggestions
    
    async def connect_to_mcp_server(self, server_config: Dict[str, Any]) -> bool:
        """Connect to an MCP server based on configuration"""
        try:
            # TODO: Implement actual MCP server connection
            server_id = server_config.get('id')
            print(f"Connecting to MCP server: {server_id}")
            # Store connection for later use
            self.mcp_connections[server_id] = server_config
            return True
        except Exception as e:
            print(f"Failed to connect to MCP server {server_config.get('id')}: {e}")
            return False
    
    async def execute_mcp_tool(self, server_id: str, tool_name: str, params: Dict[str, Any]) -> str:
        """Execute a tool call on the specified MCP server"""
        try:
            # TODO: Implement actual MCP tool execution
            if server_id not in self.mcp_connections:
                return f"Error: MCP server {server_id} not connected"
            
            # Placeholder response - replace with actual MCP call
            return f"Executed {tool_name} on {server_id} with params: {params}"
        except Exception as e:
            return f"Error executing {tool_name}: {str(e)}"

# Initialize the agent processor
agent_processor = MCPAgentProcessor()

@app.get("/health")
async def health_check():
    return {"status": "ok", "service": "mcp-agent-service", "version": "2.0.0"}

@app.post("/process", response_model=AgentResponse)
async def process_message(request: AgentRequest):
    """
    Process a message using intelligent MCP server integration
    """
    try:
        response = await agent_processor.process_message(request)
        return response
    except Exception as e:
        logger.error(f"Error in process_message: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)