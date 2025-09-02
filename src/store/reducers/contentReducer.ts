import { LOAD_CONTENT } from '@constants/StoreConstants';
import content from '@utils/content.json';

interface ContentState {
  content: any;
  features: any;
}

const initialState: ContentState = {
  content: content,
  features: {},
};

const contentReducer = (state = initialState, action: any) => {
  switch (action.type) {
    case LOAD_CONTENT:
      return {
        ...state,
        features: action.payload?.featureFlags,
      };
    default:
      return state;
  }
};

export default contentReducer;
