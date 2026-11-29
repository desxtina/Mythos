// components/RouteGuard.jsx
import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export default function RouteGuard({ children }) {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!loading) {
      // List of protected routes
      const protectedRoutes = ['/profile', '/threads', '/discuss', '/create'];
      
      const isProtectedRoute = protectedRoutes.some(route => 
        location.pathname.startsWith(route)
      );
      
      if (isProtectedRoute && !user) {
        // Redirect to login with return URL
        navigate('/login', { 
          state: { from: location.pathname },
          replace: true  // Replace in history so back button doesn't go back to protected page
        });
      }
    }
  }, [user, loading, location, navigate]);

  if (loading) {
    return <div className="text-zinc-400">Loading...</div>;
  }

  return children;
}