import { ALL_USERS, GET_USER_DETAILS } from '@constants/StoreConstants';

interface UserState {
  users: any[];
  currentUser: any;
}

const initialState: UserState = {
  users: [], // Store all fetched users here
  currentUser: null, // Store current user details
};

const userReducer = (state = initialState, action: any) => {
  switch (action.type) {
    case ALL_USERS:
      return {
        ...state,
        users: action.payload, // Full user list
      };
    case GET_USER_DETAILS:
      return {
        ...state,
        currentUser: action.payload, // Current user details
      };
    default:
      return state;
  }
};

export default userReducer;
