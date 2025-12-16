import React, { useEffect, useState } from 'react';
import { useUserAuthentication } from '@ohif/ui-next';
import { useNavigate, useLocation } from 'react-router-dom';

export const PrivateRoute = ({ children, handleUnauthenticated }) => {
  const [{ user, enabled }] = useUserAuthentication();
  const navigate = useNavigate();
  const location = useLocation();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    console.log('[PrivateRoute] Checking authentication for path:', location.pathname);
    
    // Check for token in localStorage
    const token = localStorage.getItem('token');
    
    // If no token, redirect to login immediately
    if (!token) {
      console.log('[PrivateRoute] No token found, redirecting to login...');
      navigate('/login', { replace: true });
      setIsAuthenticated(false);
      setIsChecking(false);
      return;
    }

    // Token exists, mark as authenticated
    console.log('[PrivateRoute] Token found, user authenticated');
    setIsAuthenticated(true);
    setIsChecking(false);
  }, [navigate, location.pathname]);

  // Show loading while checking authentication
  if (isChecking) {
    console.log('[PrivateRoute] Checking authentication...');
    return (
      <div className="flex h-screen w-screen items-center justify-center">
        <div className="text-white">Checking authentication...</div>
      </div>
    );
  }

  // If not authenticated, don't render children
  if (!isAuthenticated) {
    console.log('[PrivateRoute] Not authenticated, blocking access');
    return null;
  }

  // If OHIF's authentication is enabled and user is not set
  if (enabled && !user) {
    console.log('[PrivateRoute] OHIF auth enabled but no user, calling handleUnauthenticated');
    return handleUnauthenticated();
  }

  // User is authenticated, render children
  console.log('[PrivateRoute] User authenticated, rendering protected content');
  return children;
};

export default PrivateRoute;
