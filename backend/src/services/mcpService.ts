import { MCPServer, MCPRecommendationRequest, MCPRecommendationResponse } from '../../../shared/types';
import { mcpServersData } from '../data/mcpServers';
import axios from 'axios';

export class MCPService {
    private servers: MCPServer[] = mcpServersData;
    private lastFetch: Date | null = null;
    private cacheTimeout = 5 * 60 * 1000; // 5 minutes cache

    async getAllServers(): Promise<MCPServer[]> {
        // Try to fetch fresh data from glama.ai
        await this.refreshServersFromAPI();
        return this.servers;
    }

    private async refreshServersFromAPI(): Promise<void> {
        // Check if we need to refresh (cache timeout or first fetch)
        const now = new Date();
        if (this.lastFetch && (now.getTime() - this.lastFetch.getTime()) < this.cacheTimeout) {
            return; // Use cached data
        }

        try {
            console.log('Fetching MCP servers from glama.ai...');
            
            // Try multiple endpoints and methods
            const endpoints = [
                'https://glama.ai/api/mcp/servers',
                'https://glama.ai/mcp/servers.json',
                'https://api.glama.ai/mcp/servers'
            ];

            let response = null;
            for (const endpoint of endpoints) {
                try {
                    response = await axios.get(endpoint, {
                        timeout: 15000,
                        headers: {
                            'Accept': 'application/json',
                            'User-Agent': 'MCP-Chat-App/2.0',
                            'Cache-Control': 'no-cache'
                        }
                    });
                    if (response.data) {
                        console.log(`Successfully fetched from ${endpoint}`);
                        break;
                    }
                } catch (endpointError: any) {
                    console.log(`Failed to fetch from ${endpoint}:`, endpointError.message);
                    continue;
                }
            }

            if (response && response.data) {
                let dynamicServers: any[] = [];
                
                // Handle different response formats
                if (Array.isArray(response.data)) {
                    dynamicServers = this.transformGlamaData(response.data);
                } else if (response.data.servers && Array.isArray(response.data.servers)) {
                    dynamicServers = this.transformGlamaData(response.data.servers);
                } else if (typeof response.data === 'object') {
                    // Try to extract server data from object
                    const serverArrays = Object.values(response.data).filter(Array.isArray);
                    if (serverArrays.length > 0) {
                        dynamicServers = this.transformGlamaData(serverArrays[0]);
                    }
                }

                if (dynamicServers.length > 0) {
                    // Merge with fallback data, avoiding duplicates
                    const existingIds = new Set(mcpServersData.map(s => s.id));
                    const newServers = dynamicServers.filter(s => !existingIds.has(s.id));
                    
                    this.servers = [...mcpServersData, ...newServers];
                    this.lastFetch = now;
                    console.log(`✅ Loaded ${newServers.length} new servers from glama.ai (${this.servers.length} total)`);
                } else {
                    console.log('No valid server data found in API response, using fallback data');
                    this.servers = mcpServersData;
                }
            } else {
                throw new Error('No valid response from any endpoint');
            }
        } catch (error: any) {
            console.warn('❌ Failed to fetch from glama.ai, using fallback data:', error.message);
            this.servers = mcpServersData;
            
            // Set a shorter retry timeout on failure
            setTimeout(() => {
                this.lastFetch = null;
            }, 60000); // Retry in 1 minute
        }
    }

    private transformGlamaData(glamaData: any[]): MCPServer[] {
        return glamaData.map((item, index) => ({
            id: item.id || `glama-${index}`,
            name: item.name || item.title || 'Unknown Server',
            description: item.description || item.summary || 'No description available',
            category: item.category || this.inferCategory(item.name, item.description),
            tags: item.tags || this.extractTags(item.name, item.description),
            repository: item.repository || item.github || item.url,
            documentation: item.documentation || item.docs,
            installation: {
                command: item.installation?.command || 'uvx',
                args: item.installation?.args || [item.package || item.name]
            },
            capabilities: item.capabilities || this.inferCapabilities(item.description),
            useCase: item.useCase || item.description || 'General purpose MCP server',
            popularity: item.popularity || item.stars || Math.floor(Math.random() * 100)
        }));
    }

    private inferCategory(name: string, description: string): string {
        const text = `${name} ${description}`.toLowerCase();
        
        if (text.includes('database') || text.includes('sql') || text.includes('postgres') || text.includes('mysql')) {
            return 'Database';
        }
        if (text.includes('file') || text.includes('filesystem') || text.includes('storage')) {
            return 'File Management';
        }
        if (text.includes('github') || text.includes('git') || text.includes('development') || text.includes('code')) {
            return 'Development';
        }
        if (text.includes('search') || text.includes('web') || text.includes('google')) {
            return 'Search';
        }
        if (text.includes('slack') || text.includes('discord') || text.includes('chat') || text.includes('message')) {
            return 'Communication';
        }
        if (text.includes('aws') || text.includes('cloud') || text.includes('azure') || text.includes('gcp')) {
            return 'Cloud';
        }
        if (text.includes('memory') || text.includes('context') || text.includes('recall')) {
            return 'Storage';
        }
        
        return 'Utility';
    }

    private extractTags(name: string, description: string): string[] {
        const text = `${name} ${description}`.toLowerCase();
        const tags: string[] = [];
        
        const tagMap = {
            'database': ['database', 'sql', 'postgres', 'mysql', 'sqlite'],
            'files': ['file', 'filesystem', 'storage', 'directory'],
            'github': ['github', 'git', 'repository'],
            'search': ['search', 'web', 'google', 'bing'],
            'communication': ['slack', 'discord', 'chat', 'message'],
            'cloud': ['aws', 'azure', 'gcp', 'cloud'],
            'development': ['development', 'code', 'programming']
        };

        Object.entries(tagMap).forEach(([tag, keywords]) => {
            if (keywords.some(keyword => text.includes(keyword))) {
                tags.push(tag);
            }
        });

        return tags.length > 0 ? tags : ['utility'];
    }

    private inferCapabilities(description: string): string[] {
        const text = description.toLowerCase();
        const capabilities: string[] = [];
        
        if (text.includes('read') || text.includes('get') || text.includes('fetch')) {
            capabilities.push('read_data');
        }
        if (text.includes('write') || text.includes('create') || text.includes('insert')) {
            capabilities.push('write_data');
        }
        if (text.includes('search') || text.includes('find') || text.includes('query')) {
            capabilities.push('search');
        }
        if (text.includes('manage') || text.includes('update') || text.includes('modify')) {
            capabilities.push('manage');
        }
        
        return capabilities.length > 0 ? capabilities : ['general'];
    }

    async forceRefresh(): Promise<void> {
        this.lastFetch = null; // Force refresh
        await this.refreshServersFromAPI();
    }

    async getServerById(id: string): Promise<MCPServer | null> {
        return this.servers.find(server => server.id === id) || null;
    }

    async searchServers(query: string): Promise<MCPServer[]> {
        const lowercaseQuery = query.toLowerCase();

        return this.servers.filter(server =>
            server.name.toLowerCase().includes(lowercaseQuery) ||
            server.description.toLowerCase().includes(lowercaseQuery) ||
            server.category.toLowerCase().includes(lowercaseQuery) ||
            server.tags.some(tag => tag.toLowerCase().includes(lowercaseQuery)) ||
            server.useCase.toLowerCase().includes(lowercaseQuery)
        );
    }

    async recommendServers(request: MCPRecommendationRequest): Promise<MCPRecommendationResponse> {
        const { userQuery, maxRecommendations = 5 } = request;

        // Advanced semantic analysis for better recommendations
        const analysis = this.analyzeUserIntent(userQuery);
        const scoredServers = this.servers.map(server => ({
            server,
            score: this.calculateAdvancedRelevanceScore(server, analysis, userQuery)
        }));

        // Sort by score and take top recommendations
        const recommendations = scoredServers
            .filter(item => item.score > 0.3) // Higher threshold for quality
            .sort((a, b) => b.score - a.score)
            .slice(0, maxRecommendations)
            .map(item => ({ server: item.server, score: item.score }));

        const reasoning = this.generateDetailedReasoning(recommendations, analysis, userQuery);
        const confidence = this.calculateConfidence(recommendations, analysis);

        return {
            recommendations: recommendations.map(r => r.server),
            reasoning,
            confidence,
            analysis: {
                intent: analysis.intent,
                domain: analysis.domain,
                complexity: analysis.complexity,
                suggestedWorkflow: analysis.suggestedWorkflow
            }
        };
    }

    private analyzeUserIntent(query: string): {
        intent: string;
        domain: string;
        complexity: 'low' | 'medium' | 'high';
        keywords: string[];
        entities: string[];
        suggestedWorkflow: string[];
    } {
        const queryLower = query.toLowerCase();
        
        // Intent classification
        let intent = 'general';
        if (queryLower.match(/\b(create|build|make|generate|develop)\b/)) intent = 'create';
        else if (queryLower.match(/\b(search|find|look|query|get)\b/)) intent = 'retrieve';
        else if (queryLower.match(/\b(update|modify|change|edit|fix)\b/)) intent = 'update';
        else if (queryLower.match(/\b(delete|remove|clean|clear)\b/)) intent = 'delete';
        else if (queryLower.match(/\b(analyze|process|compute|calculate)\b/)) intent = 'analyze';
        else if (queryLower.match(/\b(deploy|run|execute|start|launch)\b/)) intent = 'execute';

        // Domain classification
        let domain = 'general';
        if (queryLower.match(/\b(file|document|pdf|csv|json|xml)\b/)) domain = 'files';
        else if (queryLower.match(/\b(database|sql|postgres|mysql|data|table)\b/)) domain = 'database';
        else if (queryLower.match(/\b(web|search|google|internet|website)\b/)) domain = 'web';
        else if (queryLower.match(/\b(github|git|code|repository|commit)\b/)) domain = 'development';
        else if (queryLower.match(/\b(email|mail|message|send|notify)\b/)) domain = 'communication';
        else if (queryLower.match(/\b(docker|container|kubernetes|deploy)\b/)) domain = 'devops';
        else if (queryLower.match(/\b(calendar|schedule|meeting|event)\b/)) domain = 'productivity';
        else if (queryLower.match(/\b(aws|cloud|server|infrastructure)\b/)) domain = 'cloud';

        // Complexity assessment
        const complexityIndicators = queryLower.match(/\b(integrate|automate|workflow|pipeline|complex|advanced|multiple|batch)\b/);
        const complexity = complexityIndicators ? 'high' : 
                          queryLower.split(' ').length > 10 ? 'medium' : 'low';

        // Extract entities and keywords
        const keywords = this.extractAdvancedKeywords(query);
        const entities = this.extractEntities(query);

        // Suggest workflow
        const suggestedWorkflow = this.generateWorkflowSuggestions(intent, domain, complexity);

        return { intent, domain, complexity, keywords, entities, suggestedWorkflow };
    }

    private extractAdvancedKeywords(query: string): string[] {
        // Remove stop words and extract meaningful terms
        const stopWords = new Set(['the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'can', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me', 'him', 'her', 'us', 'them']);
        
        return query.toLowerCase()
            .replace(/[^\w\s]/g, ' ')
            .split(/\s+/)
            .filter(word => word.length > 2 && !stopWords.has(word))
            .slice(0, 10); // Top 10 keywords
    }

    private extractEntities(query: string): string[] {
        // Simple entity extraction (can be enhanced with NLP libraries)
        const entities = [];
        
        // File extensions
        const fileExtensions = query.match(/\.\w{2,4}\b/g);
        if (fileExtensions) entities.push(...fileExtensions);
        
        // URLs
        const urls = query.match(/https?:\/\/[^\s]+/g);
        if (urls) entities.push(...urls);
        
        // Email addresses
        const emails = query.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g);
        if (emails) entities.push(...emails);
        
        return entities;
    }

    private generateWorkflowSuggestions(intent: string, domain: string, complexity: string): string[] {
        const workflows = [];
        
        if (domain === 'files' && intent === 'create') {
            workflows.push('1. Use Filesystem MCP to create file structure');
            workflows.push('2. Populate files with content');
            workflows.push('3. Set appropriate permissions');
        } else if (domain === 'database' && intent === 'analyze') {
            workflows.push('1. Connect to database using PostgreSQL/SQLite MCP');
            workflows.push('2. Query relevant tables');
            workflows.push('3. Process and analyze results');
        } else if (domain === 'web' && intent === 'retrieve') {
            workflows.push('1. Use Web Search MCP to find information');
            workflows.push('2. Extract relevant content');
            workflows.push('3. Summarize findings');
        }
        
        return workflows;
    }

    private calculateAdvancedRelevanceScore(server: MCPServer, analysis: any, query: string): number {
        let score = 0;
        
        // Domain matching (highest weight)
        if (this.matchesDomain(server, analysis.domain)) score += 50;
        
        // Intent matching
        if (this.matchesIntent(server, analysis.intent)) score += 30;
        
        // Keyword matching
        analysis.keywords.forEach((keyword: string) => {
            if (server.name.toLowerCase().includes(keyword)) score += 15;
            if (server.description.toLowerCase().includes(keyword)) score += 10;
            if (server.tags.some(tag => tag.toLowerCase().includes(keyword))) score += 8;
            if (server.capabilities.some(cap => cap.toLowerCase().includes(keyword))) score += 6;
        });
        
        // Popularity boost
        score += (server.popularity || 0) * 0.2;
        
        // Complexity matching
        if (analysis.complexity === 'high' && server.capabilities.length > 5) score += 10;
        if (analysis.complexity === 'low' && server.capabilities.length <= 3) score += 5;
        
        return Math.min(100, score); // Cap at 100
    }

    private matchesDomain(server: MCPServer, domain: string): boolean {
        const domainMap = {
            'files': ['File Management', 'Storage'],
            'database': ['Database'],
            'web': ['Search'],
            'development': ['Development'],
            'communication': ['Communication'],
            'devops': ['DevOps'],
            'productivity': ['Productivity'],
            'cloud': ['Cloud']
        };
        
        return (domainMap as any)[domain]?.includes(server.category) || false;
    }

    private matchesIntent(server: MCPServer, intent: string): boolean {
        const intentCapabilityMap = {
            'create': ['create', 'build', 'generate', 'write'],
            'retrieve': ['read', 'get', 'search', 'find', 'list'],
            'update': ['update', 'modify', 'edit', 'change'],
            'delete': ['delete', 'remove', 'clean'],
            'analyze': ['analyze', 'process', 'query'],
            'execute': ['execute', 'run', 'deploy', 'start']
        };
        
        const intentKeywords = (intentCapabilityMap as any)[intent] || [];
        return server.capabilities.some(cap => 
            intentKeywords.some((keyword: string) => cap.toLowerCase().includes(keyword))
        );
    }

    private generateDetailedReasoning(recommendations: any[], analysis: any, query: string): string {
        if (recommendations.length === 0) {
            return `No suitable MCP servers found for "${query}". Try rephrasing your request or being more specific about your needs.`;
        }

        const topServer = recommendations[0];
        let reasoning = `Based on your request "${query}", I've identified this as a **${analysis.intent}** operation in the **${analysis.domain}** domain.\n\n`;
        
        reasoning += `**Top Recommendation: ${topServer.server.name}** (${Math.round(topServer.score)}% match)\n`;
        reasoning += `${topServer.server.description}\n\n`;
        
        reasoning += `**Why this server fits:**\n`;
        reasoning += `• Category: ${topServer.server.category}\n`;
        reasoning += `• Key capabilities: ${topServer.server.capabilities.slice(0, 3).join(', ')}\n`;
        reasoning += `• Use case: ${topServer.server.useCase}\n\n`;
        
        if (recommendations.length > 1) {
            reasoning += `**Additional options:**\n`;
            recommendations.slice(1, 3).forEach((rec, idx) => {
                reasoning += `${idx + 2}. **${rec.server.name}** - ${rec.server.description.substring(0, 80)}...\n`;
            });
        }
        
        if (analysis.suggestedWorkflow.length > 0) {
            reasoning += `\n**Suggested workflow:**\n${analysis.suggestedWorkflow.join('\n')}`;
        }
        
        return reasoning;
    }

    private calculateConfidence(recommendations: any[], analysis: any): number {
        if (recommendations.length === 0) return 0;
        
        const avgScore = recommendations.reduce((sum, rec) => sum + rec.score, 0) / recommendations.length;
        const domainSpecificity = analysis.domain !== 'general' ? 0.2 : 0;
        const intentClarity = analysis.intent !== 'general' ? 0.2 : 0;
        
        return Math.min(0.95, (avgScore / 100) + domainSpecificity + intentClarity);
    }

    private extractKeywords(query: string): string[] {
        // Simple keyword extraction - can be enhanced with NLP
        return query.toLowerCase()
            .split(/\s+/)
            .filter(word => word.length > 2)
            .filter(word => !['the', 'and', 'for', 'with', 'can', 'you', 'how', 'what', 'where', 'when'].includes(word));
    }

    private calculateRelevanceScore(server: MCPServer, keywords: string[], query: string): number {
        let score = 0;
        const queryLower = query.toLowerCase();

        // Direct matches in name (highest weight)
        keywords.forEach(keyword => {
            if (server.name.toLowerCase().includes(keyword)) score += 10;
            if (server.description.toLowerCase().includes(keyword)) score += 5;
            if (server.category.toLowerCase().includes(keyword)) score += 7;
            if (server.useCase.toLowerCase().includes(keyword)) score += 6;
            server.tags.forEach(tag => {
                if (tag.toLowerCase().includes(keyword)) score += 4;
            });
            server.capabilities.forEach(capability => {
                if (capability.toLowerCase().includes(keyword)) score += 3;
            });
        });

        // Boost popular servers slightly
        if (server.popularity) {
            score += server.popularity * 0.1;
        }

        return score;
    }

    private generateReasoning(recommendations: MCPServer[], query: string): string {
        if (recommendations.length === 0) {
            return "No MCP servers found matching your requirements. Try rephrasing your query or being more specific.";
        }

        const topServer = recommendations[0];
        return `Based on your query "${query}", I recommend ${topServer.name} because it ${topServer.useCase.toLowerCase()}. ${recommendations.length > 1 ? `I've also found ${recommendations.length - 1} other relevant servers that might help.` : ''}`;
    }
}