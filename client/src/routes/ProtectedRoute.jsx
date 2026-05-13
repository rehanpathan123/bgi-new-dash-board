import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { ROUTES } from '../constants/routes.js';
import { useAuth } from '../hooks/useAuth.js';

export const ProtectedRoute = ({ roles }) => {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />;
  }

  if (roles && !roles.includes(user?.role)) {
    return <Navigate to={ROUTES.DASHBOARD} replace />;
  }

  return <Outlet />;
};
