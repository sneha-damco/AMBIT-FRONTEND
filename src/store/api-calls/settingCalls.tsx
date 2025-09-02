import { FETCH_LLM_MODEL_LIST, LOAD_LLM_LIST } from '@constants/StoreConstants';
import { withErrorHandling, withErrorThrowing } from '@utils/errorHandler';
import axios from 'axios';
import { bindActionCreators } from 'redux';
import { actionCreators } from '..';
import { toggleLoadingState, updateSourceData } from '@store/action-creators';

const apiUrl = import.meta.env.VITE_REACT_APP_API_BASE_URL;

export const getDataSources = async (dispatch: any) => {
  const Token = localStorage.getItem('token');
  const { toggleLoadingState, updateSourceData } = bindActionCreators(actionCreators, dispatch);

  return withErrorThrowing(
    async () => {
      toggleLoadingState(false);

      const response = await axios.get(`${apiUrl}/knowledge_source`, {
        headers: {
          Authorization: `Bearer ${Token}`,
        },
      });

      if (response?.data) {
        updateSourceData(response.data);
        toggleLoadingState(true);
        return response.data.message;
      } else {
        throw new Error('No data received from the server');
      }
    },
    {
      dispatch,
      defaultMessage: 'Failed to fetch sources',
      onError: () => {
        toggleLoadingState(true);
      },
    }
  );
};

export const deleteSource = async (dispatch: any, payload: any) => {
  const { toggleLoadingState, toggleDeleteModal } = bindActionCreators(actionCreators, dispatch);

  return withErrorThrowing(
    async () => {
      toggleLoadingState(false);
      toggleDeleteModal(true);

      const response = await axios.delete(`${apiUrl}delete_source`, {
        data: payload,
      });

      if (response.status === 200) {
        await getDataSources(dispatch);
        return response.data;
      } else {
        throw new Error(response?.data?.message || 'Failed to delete source');
      }
    },
    {
      dispatch,
      defaultMessage: 'Failed to delete source',
      onError: () => {
        toggleLoadingState(true);
      },
    }
  );
};

export const retrainSource = async (payload: any) => {
  try {
    const response = await axios.post(`${apiUrl}recreate_embeddings`, payload);
    if (response.status === 200) {
      return response.data;
    } else {
      throw response?.data?.message;
    }
  } catch (err: any) {
    throw err;
  }
};

export const fetchSourceStatus = async (dispatch: any, sourceId: any) => {
  const token = localStorage.getItem('token');
  const { toggleLoadingState, toggleStatusModal, updateSelectedSourceStatus } = bindActionCreators(
    actionCreators,
    dispatch
  );

  return withErrorThrowing(
    async () => {
      toggleLoadingState(false);

      const response = await axios.get(`${apiUrl}get_knowledge_source_status`, {
        params: {
          source_id: sourceId,
        },
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const { data, status } = response;

      if (status === 200) {
        toggleLoadingState(true);

        const current_step = data?.status?.filter((status: any) => status?.stepName === data?.current_status);

        const statusData = {
          ...data,
          current_step,
        };

        updateSelectedSourceStatus(statusData);
        toggleStatusModal(false);
        toggleLoadingState(true);
        return;
      } else {
        throw new Error(data?.message || 'Failed to fetch source status');
      }
    },
    {
      dispatch,
      defaultMessage: 'Failed to fetch source status',
      onError: () => {
        toggleLoadingState(true);
      },
    }
  );
};

export const loadLLMs = () => {
  return async (dispatch: any) => {
    return withErrorHandling(
      async () => {
        const token = localStorage.getItem('token');

        const res = await axios.get(`${apiUrl}/load_configured_llm`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = res.data.message;

        dispatch({
          type: LOAD_LLM_LIST,
          payload: data,
        });
        return data ?? [];
      },
      {
        dispatch,
        defaultMessage: 'Unable to load LLMs',
        onError: () => {
          dispatch({
            type: 'LOAD_LLM_ERROR',
            payload: 'Unable to load LLMs',
          });
        },
      }
    );
  };
};

export const fetchLlmList = () => {
  return async (dispatch: any) => {
    return withErrorThrowing(
      async () => {
        const token = localStorage.getItem('token');
        const res = await axios.get(`${apiUrl}fetch_llm_models`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = res.data.message;

        dispatch({
          type: FETCH_LLM_MODEL_LIST,
          payload: data,
        });
        return data;
      },
      {
        dispatch,
        defaultMessage: 'Unable to load LLMs',
        onError: () => {
          dispatch({
            type: 'LOAD_LLM_MODEL_ERROR',
            payload: 'Unable to load LLMs',
          });
        },
      }
    );
  };
};

export const llmcompare = async (payload: any, token: string) => {
  const response = await axios.post(`${apiUrl}/compare_llm`, payload, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });
  return response.data;
};

export const llmConfiguredbot = async (payload: any, token: string) => {
  const response = await axios.post(`${apiUrl}/configured_llms`, payload, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });
  return response.data;
};

export const getAllknowledgeSources = async () => {
  return withErrorThrowing(
    async () => {
      const token = localStorage.getItem('token');
      const { data } = await axios.get(`${apiUrl}knowledge_source`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      return data.message ?? [];
    },
    {
      defaultMessage: 'Failed to fetch knowledge sources',
    }
  );
};

export const getAllReviewChats = async () => {
  return withErrorThrowing(
    async () => {
      const token = localStorage.getItem('token');
      const { data } = await axios.get(`${apiUrl}get_all_chats`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (data) {
        updateSourceData(data);
        toggleLoadingState(true);
        return data.message;
      } else {
        throw new Error('No data received from the server');
      }
    },
    {
      defaultMessage: 'Failed to fetch review chats',
    }
  );
};

export const loadSelectedReviewChat = async (chat_id: string) => {
  return withErrorThrowing(
    async () => {
      const token = localStorage.getItem('token');
      const { data } = await axios.get(`${apiUrl}load_queries?chat_id=${chat_id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return data.message ?? [];
    },
    {
      defaultMessage: 'Failed to load selected review chat',
    }
  );
};

export const updateSelectedChat = async (chat_id: string, queries_data: any[]) => {
  const token = localStorage.getItem('token');

  return withErrorThrowing(
    async () => {
      const { data } = await axios.patch(
        `${apiUrl}queries/bulk-update`,
        {
          chat_id,
          queries_data,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );
      return data;
    },
    {
      defaultMessage: 'Failed to update selected chat',
    }
  );
};
