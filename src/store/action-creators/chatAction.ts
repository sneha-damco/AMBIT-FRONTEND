import { bindActionCreators, Dispatch } from 'redux';
import {
  ADD_RESPONSE,
  DELETE_CHAT,
  GET_ALL_REVIEW_CHATS,
  TOGGLE_CHAT_QUERIES_LOADING,
  TOGGLE_SIDEBAR_CHATS_LOADING,
  UPDATE_REVIEW_CHAT,
  RESET_CHAT_QUERIES,
} from '@constants/StoreConstants';
import { addToast } from './statusAction';
import { actionCreators } from '..';
import { v4 as uuidv4 } from 'uuid';
import { Query } from '@pages/chatbot';
import { withErrorHandling, withErrorThrowing } from '@utils/errorHandler';
import { deleteChat, handleGetChatQueries, handleGetChats } from '@store/api-calls/chatCalls';
import { getAllReviewChats, loadSelectedReviewChat, updateSelectedChat } from '@store/api-calls/settingCalls';

interface IPendingQuery {
  query: Query;
  timestamp: number;
  chatId: string;
}

interface ICacheEntry {
  data: any[];
  timestamp: number;
  size: number;
  accessCount: number;
  lastAccessed: number;
}

interface ICacheConfig {
  maxSize: number; // Maximum number of cache entries
  maxMemoryMB: number; // Maximum memory usage in MB
  ttlMinutes: number; // Time to live in minutes
  cleanupIntervalMinutes: number; // How often to run cleanup
}

class ChatQueriesCache {
  private cache = new Map<string, ICacheEntry>();
  private config: ICacheConfig;
  private cleanupTimer: NodeJS.Timeout | null = null;
  private totalMemoryUsage = 0;

  constructor(config: Partial<ICacheConfig> = {}) {
    this.config = {
      maxSize: 50, // Maximum 50 chat conversations
      maxMemoryMB: 50, // Maximum 50MB cache size
      ttlMinutes: 60, // Cache entries expire after 1 hour
      cleanupIntervalMinutes: 15, // Cleanup every 15 minutes
      ...config,
    };

    this.startCleanupTimer();
  }

  private startCleanupTimer() {
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer);
    }

    this.cleanupTimer = setInterval(() => {
      this.cleanup();
    }, this.config.cleanupIntervalMinutes * 60 * 1000);
  }

  private calculateEntrySize(data: any[]): number {
    // Estimate memory usage in bytes
    const jsonString = JSON.stringify(data);
    return new Blob([jsonString]).size;
  }

  private isExpired(entry: ICacheEntry): boolean {
    const now = Date.now();
    const expirationTime = entry.timestamp + (this.config.ttlMinutes * 60 * 1000);
    return now > expirationTime;
  }

  private getMemoryUsageMB(): number {
    return this.totalMemoryUsage / (1024 * 1024);
  }

  private evictLRU(): void {
    // Find the least recently used entry
    let oldestKey: string | null = null;
    let oldestTime = Date.now();

    for (const [key, entry] of this.cache.entries()) {
      if (entry.lastAccessed < oldestTime) {
        oldestTime = entry.lastAccessed;
        oldestKey = key;
      }
    }

    if (oldestKey) {
      this.delete(oldestKey);
    }
  }

  private evictBySize(): void {
    // Remove entries until we're under the memory limit
    while (this.getMemoryUsageMB() > this.config.maxMemoryMB && this.cache.size > 0) {
      this.evictLRU();
    }
  }

  private cleanup(): void {
    const now = Date.now();
    const keysToDelete: string[] = [];

    // Find expired entries
    for (const [key, entry] of this.cache.entries()) {
      if (this.isExpired(entry)) {
        keysToDelete.push(key);
      }
    }

    // Delete expired entries
    keysToDelete.forEach(key => {
      this.delete(key);
    });

    // If still over memory limit, evict by size
    if (this.getMemoryUsageMB() > this.config.maxMemoryMB) {
      this.evictBySize();
    }

    // If still over size limit, evict LRU
    while (this.cache.size > this.config.maxSize) {
      this.evictLRU();
    }
  }

  set(chatId: string, queries: any[]): void {
    if (!chatId || !queries) {
      return;
    }

    const size = this.calculateEntrySize(queries);
    const now = Date.now();

    // Check if adding this entry would exceed memory limit
    if (this.totalMemoryUsage + size > this.config.maxMemoryMB * 1024 * 1024) {
      this.evictBySize();
    }

    // Check if adding this entry would exceed size limit
    if (this.cache.size >= this.config.maxSize) {
      this.evictLRU();
    }

    // Remove old entry if it exists
    if (this.cache.has(chatId)) {
      this.delete(chatId);
    }

    // Add new entry
    this.cache.set(chatId, {
      data: queries,
      timestamp: now,
      size,
      accessCount: 0,
      lastAccessed: now,
    });

    this.totalMemoryUsage += size;
  }

  get(chatId: string): any[] | undefined {
    const entry = this.cache.get(chatId);
    
    if (!entry) {
      return undefined;
    }

    // Check if expired
    if (this.isExpired(entry)) {
      this.delete(chatId);
      return undefined;
    }

    // Update access statistics
    entry.accessCount++;
    entry.lastAccessed = Date.now();

    return entry.data;
  }

  has(chatId: string): boolean {
    const entry = this.cache.get(chatId);
    
    if (!entry) {
      return false;
    }

    if (this.isExpired(entry)) {
      this.delete(chatId);
      return false;
    }

    return true;
  }

  delete(chatId: string): boolean {
    const entry = this.cache.get(chatId);
    if (entry) {
      this.totalMemoryUsage -= entry.size;
      return this.cache.delete(chatId);
    }
    return false;
  }

  clear(): void {
    this.cache.clear();
    this.totalMemoryUsage = 0;
  }

  size(): number {
    return this.cache.size;
  }

  getStats(): {
    size: number;
    memoryUsageMB: number;
    maxSize: number;
    maxMemoryMB: number;
  } {
    return {
      size: this.cache.size,
      memoryUsageMB: this.getMemoryUsageMB(),
      maxSize: this.config.maxSize,
      maxMemoryMB: this.config.maxMemoryMB,
    };
  }

  destroy(): void {
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer);
      this.cleanupTimer = null;
    }
    this.clear();
  }
}

// Initialize cache with reasonable defaults
const chatQueriesCache = new ChatQueriesCache({
  maxSize: 30, // Keep 30 most recent chats
  maxMemoryMB: 25, // Limit to 25MB
  ttlMinutes: 120, // Expire after 2 hours
  cleanupIntervalMinutes: 10, // Cleanup every 10 minutes
});

const loadingChats = new Set<string>();

export const handleSetChats: any = () => {
  return async (dispatch: Dispatch) => {
    dispatch({ type: TOGGLE_SIDEBAR_CHATS_LOADING, payload: true });
    await handleGetChats(dispatch);
  };
};

export const updateChatQueriesCache = (chatId: string, queries: any[]) => {
  if (chatId && queries) {
    chatQueriesCache.set(chatId, queries);
  }
};

export const clearChatQueriesCache = () => {
  chatQueriesCache.clear();
};

export const clearChatQueriesCacheForChat = (chatId: string) => {
  chatQueriesCache.delete(chatId);
};

// // New utility functions for cache management
// export const getChatQueriesCacheStats = () => {
//   return chatQueriesCache.getStats();
// };

export const isChatQueriesCached = (chatId: string) => {
  return chatQueriesCache.has(chatId);
};

export const getCachedChatQueries = (chatId: string) => {
  return chatQueriesCache.get(chatId);
};

export const destroyChatQueriesCache = () => {
  chatQueriesCache.destroy();
};

export const handleAskQuery = (response: any) => {
  return (dispatch: Dispatch, getState: any) => {

    const activeChatId = getState().chat.activeChatId;

    const chat_id = response?.chat_id || activeChatId;
console.log("response in action",response);
    const formattedResponse = {
      id: response?.id || uuidv4(),
      content: response?.content || response?.response || 'No content',
      sender: 'bot',
      created_at: response?.created_at || new Date().toISOString(),
      updated_at: response?.updated_at || new Date().toISOString(),
      conversation_id: response?.chat_id, // Set conversation_id correctly
      chat_id: chat_id, // Ensure chat_id is always set
      reference: response?.reference || '',
    };

    dispatch({
      type: ADD_RESPONSE,
      payload: formattedResponse,
    });

    dispatch(handleSetChats());
  };
};

export const handleDeleteChat = (conversationId: string) => {
  return async (dispatch: Dispatch, getState: any) => {
    // Set loading state to prevent UI flash
    dispatch({ type: TOGGLE_CHAT_QUERIES_LOADING, payload: true });

    const success = await deleteChat(dispatch, conversationId);

    if (success) {
      // Clear cache for the deleted chat
      clearChatQueriesCacheForChat(conversationId);

      // Delete the chat from sidebar
      dispatch({ type: DELETE_CHAT, payload: conversationId });

      const state = getState();
      const { sidebarChats, selectedConversationId } = state.chat;

      const currentPath = window.location.pathname;

      if (sidebarChats.length === 0) {
        // No chats left - navigate to home and reset
        window.history.pushState(null, '', '/');
        dispatch({ type: RESET_CHAT_QUERIES });
        dispatch({ type: TOGGLE_CHAT_QUERIES_LOADING, payload: false });
      } else if (currentPath === '/') {
        // Currently on home page - just reset queries
        dispatch({ type: RESET_CHAT_QUERIES });
        dispatch({ type: TOGGLE_CHAT_QUERIES_LOADING, payload: false });
      } else if (selectedConversationId && selectedConversationId !== conversationId) {
        // Navigate to the selected conversation
        window.history.pushState(null, '', `/chat/${selectedConversationId}`);
        await dispatch(handleSetChatQueries(selectedConversationId) as any);
        dispatch({ type: TOGGLE_CHAT_QUERIES_LOADING, payload: false });
      } else if (sidebarChats.length > 0) {
        // Navigate to the first available chat
        const firstChatId = sidebarChats[0]._id;
        window.history.pushState(null, '', `/chat/${firstChatId}`);
        await dispatch(handleSetChatQueries(firstChatId) as any);
        dispatch({ type: TOGGLE_CHAT_QUERIES_LOADING, payload: false });
      }
    } else {
      // If deletion failed, just stop loading
      dispatch({ type: TOGGLE_CHAT_QUERIES_LOADING, payload: false });
    }
  };
};

export const getReviewChatsAction = () => {
  return async (dispatch: any) => {
    return withErrorHandling(
      async () => {
        const getReviewChatsActionData = await getAllReviewChats();

        dispatch({
          type: GET_ALL_REVIEW_CHATS,
          payload: getReviewChatsActionData,
        });
      },
      {
        dispatch,
        defaultMessage: 'Unable to fetch review chats',
      }
    );
  };
};

export const loadSelectedReviewChatAction = (chat_id: string) => {
  return async (dispatch: any) => {
    const { toggleLoadingState } = bindActionCreators(actionCreators, dispatch);

    return withErrorHandling(
      async () => {
        toggleLoadingState(false);

        dispatch({ type: 'CLEAR_SELECTED_REVIEW_CHAT' });

        const chatData = await loadSelectedReviewChat(chat_id);

        const mappedData = chatData.flatMap((msg: any) => [
          {
            _id: `${msg.id}-user`,
            created_at: msg.created_at,
            content: msg.query,
            sender: 'user',
            updated_at: msg.updated_at,
          },
          {
            _id: `${msg.id}-bot`,
            content: msg.response,
            created_at: msg.created_at,
            sender: 'bot',
            reference: msg.reference,
            updated_at: msg.updated_at,
          },
        ]);

        dispatch({
          type: 'LOAD_SELECTED_REVIEW_CHAT',
          payload: mappedData,
        });

        toggleLoadingState(true);
      },
      {
        dispatch,
        defaultMessage: 'Unable to fetch selected chat messages',
        onError: () => {
          toggleLoadingState(true);
        },
      }
    );
  };
};

export const updateSelectedChatAction = (chat_id: string, queries_data: any[]) => {
  return async (dispatch: any) => {
    return withErrorThrowing(
      async () => {
        const updatedChatData = await updateSelectedChat(chat_id, queries_data);
        dispatch({
          type: UPDATE_REVIEW_CHAT,
          payload: updatedChatData,
        });
        const msg = 'Chat Updated Successfully';
        dispatch(
          addToast({
            severity: 'success',
            msg,
          })
        );
        return { message: 'Chat Updated Successfully' };
      },
      {
        dispatch,
        defaultMessage: 'Failed to update chat',
      }
    );
  };
};

export const handleSetChatQueries = (conversationId: string | null) => {
  return async (dispatch: Dispatch) => {
    dispatch({ type: TOGGLE_CHAT_QUERIES_LOADING, payload: true });
    await handleGetChatQueries(dispatch, conversationId);
  };
};

export const handleRefreshChatQueries = (chat_id: string) => {
  return async (dispatch: Dispatch) => {
    if (!chat_id || chat_id === 'new' || chat_id === 'null') {
      return;
    }

    clearChatQueriesCacheForChat(chat_id);

    loadingChats.delete(chat_id);

    dispatch(handleSetChatQueries(chat_id) as any);
  };
};

export const handlePendingQueriesOnNavigation = (newChatId: string) => {
  return (dispatch: Dispatch, getState: any) => {
    const state = getState();
    const { pendingQueries } = state.chat;

    const chatPendingQueries = Array.from(pendingQueries.values()).filter(
      (pending: any) => pending.chatId === newChatId
    );

    if (chatPendingQueries.length > 0) {
      dispatch({ type: 'TOGGLE_CHAT_RESPONSE_LOADING', payload: true });
    }
  };
};

export const clearPendingQueriesForChat = (chatId: string) => {
  return (dispatch: Dispatch, getState: any) => {
    const state = getState();
    const { pendingQueries } = state.chat;

    const updatedPendingQueries = new Map<string, IPendingQuery>(pendingQueries);
    let hasRemoved = false;

    for (const [queryId, pending] of updatedPendingQueries.entries()) {
      if (pending.chatId === chatId) {
        updatedPendingQueries.delete(queryId);
        hasRemoved = true;
      }
    }

    if (hasRemoved) {
      dispatch({
        type: 'UPDATE_PENDING_QUERIES',
        payload: updatedPendingQueries,
      });
    }
  };
};
