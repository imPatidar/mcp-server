import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { ChatSession, ChatMessage, MCPServer } from '../../../shared/types';
import { chatApi } from '../services/api';

interface ChatState {
  currentSession: ChatSession | null;
  isLoading: boolean;
  error: string | null;
}

type ChatAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_SESSION'; payload: ChatSession }
  | { type: 'ADD_MESSAGE'; payload: ChatMessage }
  | { type: 'ADD_MCP_SERVER'; payload: MCPServer }
  | { type: 'REMOVE_MCP_SERVER'; payload: string };

const initialState: ChatState = {
  currentSession: null,
  isLoading: false,
  error: null,
};

const chatReducer = (state: ChatState, action: ChatAction): ChatState => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'SET_SESSION':
      return { ...state, currentSession: action.payload };
    case 'ADD_MESSAGE':
      if (!state.currentSession) return state;
      return {
        ...state,
        currentSession: {
          ...state.currentSession,
          messages: [...state.currentSession.messages, action.payload],
        },
      };
    case 'ADD_MCP_SERVER':
      if (!state.currentSession) return state;
      return {
        ...state,
        currentSession: {
          ...state.currentSession,
          activeMCPServers: [...state.currentSession.activeMCPServers, action.payload],
        },
      };
    case 'REMOVE_MCP_SERVER':
      if (!state.currentSession) return state;
      return {
        ...state,
        currentSession: {
          ...state.currentSession,
          activeMCPServers: state.currentSession.activeMCPServers.filter(
            server => server.id !== action.payload
          ),
        },
      };
    default:
      return state;
  }
};

interface ChatContextType extends ChatState {
  createSession: () => Promise<void>;
  sendMessage: (message: string) => Promise<void>;
  addMCPServer: (serverId: string) => Promise<void>;
  removeMCPServer: (serverId: string) => Promise<void>;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(chatReducer, initialState);

  const createSession = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      
      const response = await chatApi.createSession();
      dispatch({ type: 'SET_SESSION', payload: response.session });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to create session' });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const sendMessage = async (message: string) => {
    if (!state.currentSession) return;

    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });

      const response = await chatApi.sendMessage(state.currentSession.id, message);
      dispatch({ type: 'SET_SESSION', payload: response.session });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to send message' });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const addMCPServer = async (serverId: string) => {
    if (!state.currentSession) return;

    try {
      const response = await chatApi.addMCPServer(state.currentSession.id, serverId);
      dispatch({ type: 'SET_SESSION', payload: response.session });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to add MCP server' });
    }
  };

  const removeMCPServer = async (serverId: string) => {
    if (!state.currentSession) return;

    try {
      const response = await chatApi.removeMCPServer(state.currentSession.id, serverId);
      dispatch({ type: 'SET_SESSION', payload: response.session });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to remove MCP server' });
    }
  };

  useEffect(() => {
    createSession();
  }, []);

  const contextValue: ChatContextType = {
    ...state,
    createSession,
    sendMessage,
    addMCPServer,
    removeMCPServer,
  };

  return (
    <ChatContext.Provider value={contextValue}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};