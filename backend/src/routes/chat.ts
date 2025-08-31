import { Router } from 'express';
import { ChatService } from '../services/chatService';
import { createError } from '../middleware/errorHandler';

const router = Router();
const chatService = new ChatService();

// Create new chat session
router.post('/sessions', async (req, res, next) => {
  try {
    const session = await chatService.createSession();
    res.json({ session });
  } catch (error) {
    next(error);
  }
});

// Get chat session
router.get('/sessions/:sessionId', async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const session = await chatService.getSession(sessionId);
    
    if (!session) {
      throw createError('Session not found', 404);
    }
    
    res.json({ session });
  } catch (error) {
    next(error);
  }
});

// Send message to chat
router.post('/sessions/:sessionId/messages', async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const { message, mcpServers } = req.body;
    
    if (!message) {
      throw createError('Message is required', 400);
    }
    
    const response = await chatService.sendMessage(sessionId, message, mcpServers);
    res.json(response);
  } catch (error) {
    next(error);
  }
});

// Add MCP server to session
router.post('/sessions/:sessionId/mcp-servers', async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const { serverId } = req.body;
    
    if (!serverId) {
      throw createError('serverId is required', 400);
    }
    
    const session = await chatService.addMCPServer(sessionId, serverId);
    res.json({ session });
  } catch (error) {
    next(error);
  }
});

// Remove MCP server from session
router.delete('/sessions/:sessionId/mcp-servers/:serverId', async (req, res, next) => {
  try {
    const { sessionId, serverId } = req.params;
    const session = await chatService.removeMCPServer(sessionId, serverId);
    res.json({ session });
  } catch (error) {
    next(error);
  }
});

export { router as chatRouter };