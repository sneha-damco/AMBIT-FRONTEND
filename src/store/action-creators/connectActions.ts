import { GET_SOURCE_DATA, UPDATE_SOURCE_DATA, UPDATE_STATUS_DATA, UPDATE_STATUS_INFO } from '@constants/StoreConstants';

import { showErrorToast, showSuccessToast } from './toastActions';
import { deleteSource, fetchSourceStatus, getDataSources, retrainSource } from '@store/api-calls/settingCalls';

export const updateSourceData = (data: any) => {
  return async (dispatch: any) => {
    dispatch({
      type: UPDATE_SOURCE_DATA,
      payload: data,
    });
  };
};

export const fetchDataSources = () => {
  return async (dispatch: any) => {
    try {
      const response = await getDataSources(dispatch);
      dispatch({ type: GET_SOURCE_DATA, payload: response });
    } catch (err: any) {
      dispatch(showErrorToast(err?.message));
    }
  };
};

export const updateSourceStatusInfo = (data: any) => {
  return async (dispatch: any) => {
    dispatch({
      type: UPDATE_STATUS_INFO,
      payload: data,
    });
  };
};

export const updateSelectedSourceStatus = (data: any) => {
  return async (dispatch: any) => {
    dispatch({
      type: UPDATE_STATUS_DATA,
      payload: data,
    });
  };
};

// API dipatcher to remove an existing source
export const removeSource = (id: string) => {
  return async (dispatch: any) => {
    try {
      const payload = {
        object_id: id,
      };

      const response = await deleteSource(dispatch, payload);
      dispatch(showSuccessToast(response.message));
    } catch (err: any) {
      dispatch(showErrorToast(err?.message));
    }
  };
};

export const refreshSourceEmbed = (data: any) => {
  return async (dispatch: any) => {
    try {
      const payload = {
        source_id: data,
      };
      const response = await retrainSource(payload);

      // Await fetchDataSources if it returns a promise (most likely it does)
      await dispatch(fetchDataSources() as any);

      dispatch(showSuccessToast(response.message));
    } catch (err: any) {
      dispatch(showErrorToast(err?.message));
    }
  };
};

export const getSelectedSourceInfo = (sourceId: string) => {
  return async (dispatch: any) => {
    try {
      await fetchSourceStatus(dispatch, sourceId);
    } catch (err: any) {
      dispatch(showErrorToast(err?.message));
    }
  };
};
