import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    // Redirect to login if unauthenticated
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Role not authorized, maybe redirect to a generic page or their specific dashboard
    return <Navigate to="/" replace />;
  }

  // If requires approval but not approved
  if (user.role !== 'CITIZEN' && user.role !== 'ADMIN' && !user.isApproved) {
    if (location.pathname !== '/pending') {
      return <Navigate to="/pending" replace />;
    }
  }

  return children;
};
