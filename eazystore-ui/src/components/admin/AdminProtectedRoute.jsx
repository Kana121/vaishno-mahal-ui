import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectUser } from '../../store/auth-slice';
import { toast } from 'react-toastify';

const AdminProtectedRoute = ({ children }) => {
  const user = useSelector(selectUser);
  const location = useLocation();
  const isAuthenticated = !!user;
  const isAdmin = user?.roles?.includes('ROLE_ADMIN');

  useEffect(() => {
    if (!isAuthenticated) {
      // Store the intended URL to redirect after login
      sessionStorage.setItem('redirectPath', location.pathname);
      toast.error('Please log in to access the admin panel');
    } else if (!isAdmin) {
      toast.error('You do not have permission to access this page');
    }
  }, [isAuthenticated, isAdmin, location.pathname]);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default AdminProtectedRoute;
