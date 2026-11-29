// components/Profile.jsx (or components/UserProfile.jsx)
import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext'; // Adjust path as needed

/**
 * Circular Profile Component
 * - Logged in: Shows user's profile color with initial, links to /profile
 * - Logged out: Shows grayscale icon, links to /signin
 */
export default function Profile({ size = 'md', className = '' }) {
  const { user, loading } = useAuth();
  
  // Size classes
  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
    xl: 'w-14 h-14 text-lg'
  };
  
  // If still loading auth state, show placeholder
  if (loading) {
    return (
      <div className={`${sizeClasses[size]} rounded-full border border-zinc-800 bg-zinc-900/40 animate-pulse ${className}`}></div>
    );
  }
  
  // If user is logged in
  if (user) {
    const initial = user.username?.charAt(0).toUpperCase() || 'U';
    const profileColor = user.profile_color || '#3f3f46'; // Default zinc-700
    
    return (
      <Link 
        to="/Profile" 
        className={`${sizeClasses[size]} rounded-full border border-zinc-800 flex items-center justify-center font-semibold text-zinc-100 transition-all hover:scale-105 hover:shadow-lg ${className}`}
        style={{ backgroundColor: profileColor }}
        title={`Profile: ${user.username}`}
        aria-label={`Go to ${user.username}'s profile`}
      >
        {initial}
      </Link>
    );
  }
  
  // If user is not logged in
  return (
    <Link 
      to="login" 
      className={`${sizeClasses[size]} rounded-full border border-zinc-800 bg-zinc-900/60 flex items-center justify-center text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60 transition-all ${className}`}
      title="Sign in"
      aria-label="Sign in to your account"
    >
      <svg 
        xmlns="http://www.w3.org/2000/svg" 
        className="h-1/2 w-1/2" 
        fill="none" 
        viewBox="0 0 24 24" 
        stroke="currentColor"
      >
        <path 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          strokeWidth={2} 
          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" 
        />
      </svg>
    </Link>
  );
}



Profile.defaultProps = {
  size: 'md',
  className: ''
};