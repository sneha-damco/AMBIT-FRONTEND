import { withErrorThrowing } from '@utils/errorHandler';
import axios from 'axios';
import { bindActionCreators } from 'redux';
import { actionCreators } from '..';
import { clearAuthData, safelyParseJWT } from '@utils/authUtils';

const apiUrl = import.meta.env.VITE_REACT_APP_API_BASE_URL;

export const getUserInfo = async () => {
  return withErrorThrowing(
    async () => {
      const token = localStorage.getItem('token');
      if (token) {
        const response = await axios.get(`${apiUrl}get_user_details`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const userToken = {
          userId: response?.data?.id,
          username: response?.data?.username,
          role: response?.data?.roles,
          profileImage: response?.data?.profile_pic,
        };

        return userToken;
      }
      return {};
    },
    {
      defaultMessage: 'Failed to get user info',
      onError: () => {
        localStorage.clear();
      },
    }
  );
};

export const userLogin = async (dispatch: any, payload: any) => {
  const { toggleLoadingState, updateUser } = bindActionCreators(actionCreators, dispatch);

  return withErrorThrowing(
    async () => {
      toggleLoadingState(false);
      const response = await axios.post(`${apiUrl}login`, payload);

      updateUser(response?.data);
      toggleLoadingState(true);
      localStorage.setItem('token', response?.data?.token);

      return { message: 'Logged in successfully' };
    },
    {
      dispatch,
      defaultMessage: 'Login failed',
      onError: () => {
        toggleLoadingState(true);
        localStorage.clear();
      },
    }
  );
};

export const userRegistration = async (payload: any) => {
  return withErrorThrowing(
    async () => {
      const response = await axios.post(`${apiUrl}register`, payload);
      return response.data;
    },
    {
      defaultMessage: 'Registration failed',
      onError: () => {
        clearAuthData();
      },
    }
  );
};

export const getAllUsers = async () => {
  try {
    const token = localStorage.getItem('token');
    const { data } = await axios.get(`${apiUrl}users/`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (data && typeof data === 'object' && data.message && Array.isArray(data.message)) {
      return data.message;
    }

    return data ?? [];
  } catch (error) {
    throw error;
  }
};

export const updateUserRole = async (payload: any) => {
  const token = localStorage.getItem('token');

  return withErrorThrowing(
    async () => {
      const { data } = await axios.patch(
        `${apiUrl}update_user_roles`,
        {
          username: payload.username,
          roles: payload.roles,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      return data ?? [];
    },
    {
      defaultMessage: 'Failed to update user role',
    }
  );
};

export const addUserProfileImage = async (username: string, profile_image: File) => {
  const token = localStorage.getItem('token');

  return withErrorThrowing(
    async () => {
      const formData = new FormData();
      formData.append('username', username);
      formData.append('profile_image', profile_image);

      const { data } = await axios.post(`${apiUrl}/upload_profile_pic`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });
      return data ?? [];
    },
    {
      defaultMessage: 'Failed to upload profile image',
    }
  );
};

export const getUserProfileImage = async () => {
  return withErrorThrowing(
    async () => {
      const token = localStorage.getItem('token');

      const fetchRoles = safelyParseJWT(token || '') || {};

      const { data } = await axios.get(`${apiUrl}get_profile_pic`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params: {
          username: fetchRoles.sub,
        },
      });
      const imageDataUrl = `data:image/png;base64,${data.profile_pic}`;

      return imageDataUrl ?? [];
    },
    {
      defaultMessage: 'Failed to get user profile image',
    }
  );
};

export const deleteUserProfileImage = async () => {
  const token = localStorage.getItem('token');
  const fetchRoles = safelyParseJWT(token || '') || {};

  return withErrorThrowing(
    async () => {
      const { data } = await axios.delete(`${apiUrl}/delete_profile_pic`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        data: { username: fetchRoles.sub },
      });
      return data ?? [];
    },
    {
      defaultMessage: 'Failed to delete user profile image',
    }
  );
};
