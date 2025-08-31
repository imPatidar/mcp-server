import { MCPServer } from '../../../shared/types';

// Sample MCP servers data based on glama.ai/mcp/servers
export const mcpServersData: MCPServer[] = [
  {
    id: 'filesystem',
    name: 'Filesystem',
    description: 'Secure file operations with configurable access controls',
    category: 'File Management',
    tags: ['files', 'filesystem', 'read', 'write', 'directory'],
    repository: 'https://github.com/modelcontextprotocol/servers',
    installation: {
      command: 'uvx',
      args: ['mcp-server-filesystem']
    },
    capabilities: ['read_file', 'write_file', 'create_directory', 'list_directory', 'move_file'],
    useCase: 'Provides secure file system operations for reading, writing, and managing files and directories',
    popularity: 95
  },
  {
    id: 'github',
    name: 'GitHub',
    description: 'Comprehensive GitHub integration for repository management',
    category: 'Development',
    tags: ['github', 'git', 'repository', 'issues', 'pull-requests'],
    repository: 'https://github.com/modelcontextprotocol/servers',
    installation: {
      command: 'uvx',
      args: ['mcp-server-github']
    },
    capabilities: ['create_repository', 'manage_issues', 'create_pull_request', 'search_code', 'get_repository_info'],
    useCase: 'Enables comprehensive GitHub operations including repository management, issue tracking, and code search',
    popularity: 90
  },
  {
    id: 'postgres',
    name: 'PostgreSQL',
    description: 'Database operations and query execution for PostgreSQL',
    category: 'Database',
    tags: ['database', 'postgresql', 'sql', 'query', 'data'],
    repository: 'https://github.com/modelcontextprotocol/servers',
    installation: {
      command: 'uvx',
      args: ['mcp-server-postgres']
    },
    capabilities: ['execute_query', 'get_schema', 'list_tables', 'insert_data', 'update_data'],
    useCase: 'Provides secure PostgreSQL database operations including queries, schema inspection, and data manipulation',
    popularity: 85
  },
  {
    id: 'web-search',
    name: 'Web Search',
    description: 'Search the web using various search engines',
    category: 'Search',
    tags: ['search', 'web', 'google', 'bing', 'internet'],
    repository: 'https://github.com/modelcontextprotocol/servers',
    installation: {
      command: 'uvx',
      args: ['mcp-server-web-search']
    },
    capabilities: ['web_search', 'get_page_content', 'search_news', 'search_images'],
    useCase: 'Enables web searching capabilities using multiple search engines and content retrieval',
    popularity: 88
  },
  {
    id: 'slack',
    name: 'Slack',
    description: 'Slack workspace integration for messaging and channel management',
    category: 'Communication',
    tags: ['slack', 'messaging', 'channels', 'workspace', 'communication'],
    repository: 'https://github.com/modelcontextprotocol/servers',
    installation: {
      command: 'uvx',
      args: ['mcp-server-slack']
    },
    capabilities: ['send_message', 'create_channel', 'list_channels', 'get_user_info', 'upload_file'],
    useCase: 'Provides Slack integration for sending messages, managing channels, and workspace operations',
    popularity: 75
  },
  {
    id: 'aws-docs',
    name: 'AWS Documentation',
    description: 'Access AWS documentation and service information',
    category: 'Cloud',
    tags: ['aws', 'cloud', 'documentation', 'services', 'reference'],
    repository: 'https://github.com/awslabs/aws-documentation-mcp-server',
    installation: {
      command: 'uvx',
      args: ['awslabs.aws-documentation-mcp-server@latest']
    },
    capabilities: ['search_docs', 'get_service_info', 'list_services', 'get_api_reference'],
    useCase: 'Provides access to comprehensive AWS documentation and service information',
    popularity: 80
  },
  {
    id: 'sqlite',
    name: 'SQLite',
    description: 'SQLite database operations and management',
    category: 'Database',
    tags: ['database', 'sqlite', 'sql', 'local', 'embedded'],
    repository: 'https://github.com/modelcontextprotocol/servers',
    installation: {
      command: 'uvx',
      args: ['mcp-server-sqlite']
    },
    capabilities: ['execute_query', 'create_table', 'insert_data', 'backup_database', 'get_schema'],
    useCase: 'Enables SQLite database operations for local data storage and management',
    popularity: 70
  },
  {
    id: 'memory',
    name: 'Memory',
    description: 'Persistent memory storage for conversations and context',
    category: 'Storage',
    tags: ['memory', 'storage', 'context', 'persistence', 'recall'],
    repository: 'https://github.com/modelcontextprotocol/servers',
    installation: {
      command: 'uvx',
      args: ['mcp-server-memory']
    },
    capabilities: ['store_memory', 'retrieve_memory', 'search_memories', 'delete_memory', 'list_memories'],
    useCase: 'Provides persistent memory storage for maintaining context across conversations',
    popularity: 65
  },
  {
    id: 'brave-search',
    name: 'Brave Search',
    description: 'Search the web using Brave Search API',
    category: 'Search',
    tags: ['search', 'web', 'brave', 'internet', 'privacy'],
    repository: 'https://github.com/modelcontextprotocol/servers',
    installation: {
      command: 'uvx',
      args: ['mcp-server-brave-search']
    },
    capabilities: ['web_search', 'news_search', 'image_search', 'video_search'],
    useCase: 'Privacy-focused web search using Brave Search API',
    popularity: 78
  },
  {
    id: 'google-drive',
    name: 'Google Drive',
    description: 'Access and manage Google Drive files and folders',
    category: 'File Management',
    tags: ['google', 'drive', 'cloud', 'files', 'storage'],
    repository: 'https://github.com/modelcontextprotocol/servers',
    installation: {
      command: 'uvx',
      args: ['mcp-server-google-drive']
    },
    capabilities: ['list_files', 'download_file', 'upload_file', 'create_folder', 'share_file'],
    useCase: 'Manage Google Drive files and folders with full CRUD operations',
    popularity: 82
  },
  {
    id: 'notion',
    name: 'Notion',
    description: 'Interact with Notion databases and pages',
    category: 'Productivity',
    tags: ['notion', 'database', 'notes', 'productivity', 'workspace'],
    repository: 'https://github.com/modelcontextprotocol/servers',
    installation: {
      command: 'uvx',
      args: ['mcp-server-notion']
    },
    capabilities: ['query_database', 'create_page', 'update_page', 'search_pages'],
    useCase: 'Create, read, and update Notion pages and database entries',
    popularity: 73
  },
  {
    id: 'calendar',
    name: 'Calendar',
    description: 'Manage calendar events and scheduling',
    category: 'Productivity',
    tags: ['calendar', 'events', 'scheduling', 'time', 'meetings'],
    repository: 'https://github.com/modelcontextprotocol/servers',
    installation: {
      command: 'uvx',
      args: ['mcp-server-calendar']
    },
    capabilities: ['create_event', 'list_events', 'update_event', 'delete_event', 'find_free_time'],
    useCase: 'Manage calendar events, schedule meetings, and find available time slots',
    popularity: 69
  },
  {
    id: 'email',
    name: 'Email',
    description: 'Send and manage emails through various providers',
    category: 'Communication',
    tags: ['email', 'gmail', 'outlook', 'communication', 'messages'],
    repository: 'https://github.com/modelcontextprotocol/servers',
    installation: {
      command: 'uvx',
      args: ['mcp-server-email']
    },
    capabilities: ['send_email', 'read_emails', 'search_emails', 'create_draft', 'manage_labels'],
    useCase: 'Send emails, read inbox, and manage email communications',
    popularity: 76
  },
  {
    id: 'jira',
    name: 'Jira',
    description: 'Manage Jira issues, projects, and workflows',
    category: 'Development',
    tags: ['jira', 'issues', 'project', 'agile', 'tickets'],
    repository: 'https://github.com/modelcontextprotocol/servers',
    installation: {
      command: 'uvx',
      args: ['mcp-server-jira']
    },
    capabilities: ['create_issue', 'update_issue', 'search_issues', 'manage_projects', 'track_progress'],
    useCase: 'Create and manage Jira issues, track project progress, and handle workflows',
    popularity: 71
  },
  {
    id: 'docker',
    name: 'Docker',
    description: 'Manage Docker containers, images, and services',
    category: 'DevOps',
    tags: ['docker', 'containers', 'images', 'devops', 'deployment'],
    repository: 'https://github.com/modelcontextprotocol/servers',
    installation: {
      command: 'uvx',
      args: ['mcp-server-docker']
    },
    capabilities: ['list_containers', 'start_container', 'stop_container', 'build_image', 'manage_volumes'],
    useCase: 'Manage Docker containers, build images, and handle containerized applications',
    popularity: 84
  },
  {
    id: 'kubernetes',
    name: 'Kubernetes',
    description: 'Manage Kubernetes clusters, pods, and deployments',
    category: 'DevOps',
    tags: ['kubernetes', 'k8s', 'pods', 'deployments', 'orchestration'],
    repository: 'https://github.com/modelcontextprotocol/servers',
    installation: {
      command: 'uvx',
      args: ['mcp-server-kubernetes']
    },
    capabilities: ['list_pods', 'create_deployment', 'scale_deployment', 'get_logs', 'manage_services'],
    useCase: 'Manage Kubernetes clusters, deploy applications, and monitor pod health',
    popularity: 79
  },
  {
    id: 'redis',
    name: 'Redis',
    description: 'Interact with Redis cache and data structures',
    category: 'Database',
    tags: ['redis', 'cache', 'memory', 'key-value', 'data'],
    repository: 'https://github.com/modelcontextprotocol/servers',
    installation: {
      command: 'uvx',
      args: ['mcp-server-redis']
    },
    capabilities: ['get_key', 'set_key', 'delete_key', 'list_keys', 'manage_data_structures'],
    useCase: 'Manage Redis cache, store key-value pairs, and work with Redis data structures',
    popularity: 77
  }
];