import { TOGGLE_LOADING_STATE } from '@constants/StoreConstants';

interface StatusState {
  isLoading: boolean;
  loadingMessage?: string;
}

const initialState: StatusState = {
  isLoading: false,
  loadingMessage: '',
};

const statusReducer = (state = initialState, action: any) => {
  switch (action.type) {
    case TOGGLE_LOADING_STATE:
      return {
        ...state,
        isLoading: action.payload,
        loadingMessage: action.loadingMessage || '',
      };
    default:
      return state;
  }
};

export default statusReducer;
