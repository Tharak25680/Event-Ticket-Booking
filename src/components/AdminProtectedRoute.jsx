import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';

const AdminProtectedRoute = ({ children }) => {
  const { adminUser } = useAppContext();

  if (!adminUser) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default AdminProtectedRoute;
