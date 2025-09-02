import { ADD_TOAST, DELETE_TOAST, SHOW_TOAST } from '@constants/StoreConstants';
import { AddToastType } from '@store/action-creators/statusAction';

const initialState: AddToastType = {
  msg: '',
  severity: 'error',
  isOpen: false,
};

const toastReducer = (state = initialState, action: any) => {
  switch (action.type) {
    case ADD_TOAST:
      return {
        ...state,
        isOpen: true,
        msg: action.payload?.msg,
        severity: action?.payload?.severity,
      };
    case DELETE_TOAST:
      return {
        ...state,
        isOpen: false,
        msg: action.payload?.msg,
        severity: action?.payload?.severity,
      };
    case SHOW_TOAST:
      return {
        ...state,
        isOpen: false,
        msg: action.payload?.msg,
        severity: action?.payload?.severity,
      };
    default:
      return state;
  }
};

export default toastReducer;
