import { LIKE_MESSAGE_STATE, SET_CHAT_QUERIES, SET_SIDEBAR_CHATS } from '@constants/StoreConstants';
import { getRequest, postRequest } from '@utils/api';
import { withErrorHandling, withErrorThrowing, withBooleanResult } from '@utils/errorHandler';
import axios from 'axios';
import { isTokenExpired } from '@utils/functions';
import { safelyParseJWT } from '@utils/authUtils';
import { 
  updateChatQueriesCache, 
  isChatQueriesCached, 
  getCachedChatQueries 
} from '../action-creators/chatAction';

const apiUrl = import.meta.env.VITE_REACT_APP_API_BASE_URL;

export const handleGetChats = async (dispatch: any) => {
  return withErrorHandling(
    async () => {
      const token = localStorage.getItem('token');
      // const fetchRoles = safelyParseJWT(token || '') || {};

      const { data } = await getRequest(
        'get_chats',
        { user_id: "admin_user" },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      dispatch({ type: SET_SIDEBAR_CHATS, payload: data });

      return data ?? [];
    },
    {
      dispatch,
      defaultMessage: 'Unable to fetch chats',
      showToast: (() => {
        const token = localStorage.getItem('token');
        return token && !isTokenExpired(token);
      })(),
    }
  );
};

export const handleGetChatQueries = async (dispatch: any, conversationId: string | null) => {
  if (!conversationId || conversationId === null) {
    return;
  }

  return withErrorHandling(
    async () => {
      // Check cache first
      if (isChatQueriesCached(conversationId)) {
        const cachedQueries = getCachedChatQueries(conversationId);
        if (cachedQueries) { 
          dispatch({
            type: SET_CHAT_QUERIES,
            payload: { chatId: conversationId, queries: cachedQueries },
          });

          // Still need to fetch likes from API
          const token = localStorage.getItem('token');
          const response = await getRequest(
            'load_queries',
            { chat_id: conversationId },
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );

          const data = response?.data?.message ?? [];
          const initialLikes: Record<string, boolean | null> = {};
          data.forEach((item: any) => {
            if (item.id && item.is_like !== null && item.is_like !== undefined) {
              initialLikes[item.id] = item.is_like;
            }
          });

          dispatch({
            type: LIKE_MESSAGE_STATE,
            payload: initialLikes,
          });

          return cachedQueries;
        }
      }

      // Fetch from API if not cached
      const token = localStorage.getItem('token');
      const response = await getRequest(
        'load_queries',
        { chat_id: conversationId },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = response?.data?.message ?? [];

      if (!Array.isArray(data)) {
        throw new Error('API did not return an array of queries.');
      }

      const enrichedQueries = data.flatMap((item: any) => {
        const messages = [];

        // User message (query)
        if (item.query) {
          messages.push({
            id: item.id,
            sender: 'user',
            content: item.query,
            created_at: item.created_at,
            updated_at: item.updated_at,
            chat_id: conversationId,
          });
        }

        // Bot response
        if (item.response) {
          messages.push({
            id: item.id,
            sender: 'bot',
            content: item.response,
            created_at: item.created_at,
            updated_at: item.updated_at,
            reference: item.reference,
            chat_id: conversationId,
          });
        }

        return messages;
      });

      // Cache the enriched queries
      updateChatQueriesCache(conversationId, enrichedQueries);

      dispatch({
        type: SET_CHAT_QUERIES,
        payload: { chatId: conversationId, queries: enrichedQueries },
      });

      const initialLikes: Record<string, boolean | null> = {};
      data.forEach((item: any) => {
        if (item.id && item.is_like !== null && item.is_like !== undefined) {
          initialLikes[item.id] = item.is_like;
        }
      });

      dispatch({
        type: LIKE_MESSAGE_STATE,
        payload: initialLikes,
      });

      return enrichedQueries;
    },
    {
      dispatch,
      defaultMessage: 'Unable to fetch queries',
      onError: () => {
        dispatch({ type: SET_CHAT_QUERIES, payload: { queries: [], chatId: '' } });
      },
    }
  );
};

export const deleteChat = async (dispatch: any, chat_id: string): Promise<boolean> => {
  const token = localStorage.getItem('token');

  return withBooleanResult(
    async () => {
      await postRequest(
        'delete_chat',
        { chat_id },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
    },
    {
      dispatch,
      defaultMessage: 'Unable to delete chat',
    }
  );
};

export const handleLikeMessage = async (queryId: string, isLiked: boolean | null) => {
  const token = localStorage.getItem('token');

  return withErrorHandling(
    async () => {
      const payload =
        isLiked === null
          ? { query_id: queryId, is_like: null } // explicitly unliking
          : { query_id: queryId, is_like: isLiked };

      await postRequest('mark_like_dislike', payload, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
    },
    {
      defaultMessage: 'Error updating like/dislike',
      logError: true,
      showToast: false,
    }
  );
};

export const getChatBotllms = async () => {
  return withErrorThrowing(
    async () => {
      const token = localStorage.getItem('token');
      const { data } = await axios.get(`${apiUrl}fetch_configured_llm_models`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const llms = data.map((llm: any) => ({
        label: llm.label,
        model: llm.model,
        default: llm.default,
      }));

      return llms;
    },
    {
      defaultMessage: 'Failed to fetch chatbot LLMs',
    }
  );
};
