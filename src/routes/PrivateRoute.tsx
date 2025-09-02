import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { getAuthStatus, hasRequiredRole } from '@utils/authUtils';

interface PrivateRouteProps {
  allowedRoles?: number[];
  children?: React.ReactNode;
}

const PrivateRoute: React.FC<PrivateRouteProps> = ({ allowedRoles, children }) => {
  const location = useLocation();
  const { user } = useSelector((state: any) => state.login);

  const { isAuthenticated, userRoles } = getAuthStatus(user);

  if (!isAuthenticated) {
    return <Navigate to='/login' replace state={{ from: location }} />;
  }

  if (allowedRoles && allowedRoles.length > 0 && userRoles.length > 0) {
    if (!hasRequiredRole(userRoles, allowedRoles)) {
      return <Navigate to='/' replace state={{ from: location }} />;
    }
  }
  return <>{children || <Outlet />}</>;
};

export default PrivateRoute;
