import { Router } from 'express';
import { MCPService } from '../services/mcpService';
import { MCPRecommendationRequest } from '../../../shared/types';
import { createError } from '../middleware/errorHandler';

const router = Router();
const mcpService = new MCPService();

// Get all MCP servers
router.get('/servers', async (req, res, next) => {
  try {
    const servers = await mcpService.getAllServers();
    res.json({ servers });
  } catch (error) {
    next(error);
  }
});

// Get server by ID
router.get('/servers/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const server = await mcpService.getServerById(id);
    
    if (!server) {
      throw createError('Server not found', 404);
    }
    
    res.json({ server });
  } catch (error) {
    next(error);
  }
});

// Search servers
router.get('/search', async (req, res, next) => {
  try {
    const { q } = req.query;
    
    if (!q || typeof q !== 'string') {
      throw createError('Query parameter "q" is required', 400);
    }
    
    const servers = await mcpService.searchServers(q);
    res.json({ servers, query: q });
  } catch (error) {
    next(error);
  }
});

// Get server recommendations
router.post('/recommend', async (req, res, next) => {
  try {
    const request: MCPRecommendationRequest = req.body;
    
    if (!request.userQuery) {
      throw createError('userQuery is required', 400);
    }
    
    const recommendation = await mcpService.recommendServers(request);
    res.json(recommendation);
  } catch (error) {
    next(error);
  }
});

// Refresh servers from external API
router.post('/refresh', async (req, res, next) => {
  try {
    await mcpService.forceRefresh();
    const servers = await mcpService.getAllServers();
    res.json({ 
      message: 'Servers refreshed successfully', 
      count: servers.length,
      servers 
    });
  } catch (error) {
    next(error);
  }
});

export { router as mcpRouter };