import { Dispatch } from 'redux';
import { addToast } from '@store/action-creators';

export interface ApiError {
  message: string;
  status?: number;
  code?: string;
}

export interface ErrorHandlerOptions {
  dispatch?: Dispatch;
  showToast?: boolean;
  toastSeverity?: 'error' | 'warning' | 'info';
  defaultMessage?: string;
  logError?: boolean;
  onError?: () => void;
}

/**
 * Standardized error handler for API calls
 */
export const handleApiError = (error: any, options: ErrorHandlerOptions = {}): ApiError => {
  const {
    dispatch,
    showToast = true,
    toastSeverity = 'error',
    defaultMessage = 'An error occurred',
    logError = true,
  } = options;

  // Extract error message
  let errorMessage = defaultMessage;
  let status: number | undefined;
  let code: string | undefined;

  if (error?.response?.data?.message) {
    errorMessage = error.response.data.message;
    status = error.response.status;
  } else if (error?.response?.data?.error) {
    errorMessage = error.response.data.error;
    status = error.response.status;
  } else if (error?.message) {
    errorMessage = error.message;
  } else if (typeof error === 'string') {
    errorMessage = error;
  }

  // Log error if enabled
  if (logError) {
    console.error('API Error:', {
      message: errorMessage,
      status,
      code,
      originalError: error,
    });
  }

  // Show toast if dispatch is provided and showToast is true
  if (dispatch && showToast) {
    dispatch(
      addToast({
        severity: toastSeverity,
        msg: errorMessage,
      })
    );
  }

  return {
    message: errorMessage,
    status,
    code,
  };
};

/**
 * Wrapper for API calls with standardized error handling
 */
export const withErrorHandling = async <T>(
  apiCall: () => Promise<T>,
  options: ErrorHandlerOptions = {}
): Promise<T | null> => {
  try {
    return await apiCall();
  } catch (error) {
    handleApiError(error, options);
    if (options.onError) {
      options.onError();
    }
    return null;
  }
};

/**
 * Wrapper for API calls that should throw errors
 */
export const withErrorThrowing = async <T>(
  apiCall: () => Promise<T>,
  options: ErrorHandlerOptions = {}
): Promise<T> => {
  try {
    return await apiCall();
  } catch (error) {
    const apiError = handleApiError(error, options);
    throw new Error(apiError.message);
  }
};

/**
 * Wrapper for API calls that should return boolean
 */
export const withBooleanResult = async (
  apiCall: () => Promise<any>,
  options: ErrorHandlerOptions = {}
): Promise<boolean> => {
  try {
    await apiCall();
    return true;
  } catch (error) {
    handleApiError(error, options);
    return false;
  }
};
