import { ALL_USERS, GET_USER_DETAILS, UPDATE_USER_INFO, UPDATE_USER_ROLE } from '@constants/StoreConstants';
import { addToast } from './statusAction';
import { withErrorHandling, withErrorThrowing } from '@utils/errorHandler';
import { getAllUsers, getUserInfo, updateUserRole, userLogin, userRegistration } from '@store/api-calls/userCalls';

export const loginUser = (payload: any) => {
  return async (dispatch: any) => {
    await userLogin(dispatch, payload);
  };
};

export const updateUser = (data: any) => {
  return async (dispatch: any) => {
    dispatch({
      type: UPDATE_USER_INFO,
      payload: data,
    });
  };
};

export const registerUser = (data: any) => {
  return async (dispatch: any) => {
    try {
      const userData = await userRegistration(data);
      // Don't dispatch user data to Redux - user should log in explicitly
      // dispatch({
      //   type: REGISTER_USER,
      //   payload: userData,
      // });

      return { message: 'Registered successfully' };
    } catch (error) {
      throw error;
    }
  };
};

export const getUsers = () => {
  return async (dispatch: any) => {
    try {
      const userData = await getAllUsers();
      if (userData && Array.isArray(userData)) {
        dispatch({
          type: ALL_USERS,
          payload: userData,
        });
      } else {
        dispatch({
          type: ALL_USERS,
          payload: [],
        });
      }
    } catch (error) {
      dispatch({
        type: ALL_USERS,
        payload: [],
      });
    }
  };
};

export const updateUserRoleAction = (data: any) => {
  return async (dispatch: any) => {
    try {
      const userRoleData = await updateUserRole(data);

      dispatch({
        type: UPDATE_USER_ROLE,
        payload: userRoleData,
      });

      dispatch(addToast({ severity: 'success', msg: 'User Role updated successfully' }));
      return { message: 'User Role updated successfully' };
    } catch (error) {
      throw error;
    }
  };
};

export const getUserDeatilsAction = () => {
  return async (dispatch: any) => {
    return withErrorHandling(
      async () => {
        const user = await getUserInfo();

        dispatch({
          type: GET_USER_DETAILS,
          payload: user,
        });
      },
      {
        dispatch,
        defaultMessage: 'Failed to fetch user details',
        showToast: false,
        logError: true,
      }
    );
  };
};
