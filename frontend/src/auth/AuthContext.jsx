import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  async function loadMe() {
    try {
      const res = await api.get("/api/auth/me/");
      setUser(res.data);
    } catch(error) {
      console.error("Auth Check Failed:", error.response?.status);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  // AuthContext.jsx - Add to useEffect
useEffect(() => {
  loadMe();
  
  // Handle page visibility changes (like when coming back via back button)
  const handleVisibilityChange = () => {
    if (document.visibilityState === 'visible') {
      // Re-check auth when page becomes visible again
      loadMe();
    }
  };
  
  // Handle page load (including back/forward navigation)
  const handlePageShow = (event) => {
    if (event.persisted) {
      // Page was restored from bfcache (back/forward cache)
      loadMe();
    }
  };
  
  document.addEventListener('visibilitychange', handleVisibilityChange);
  window.addEventListener('pageshow', handlePageShow);
  
  return () => {
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    window.removeEventListener('pageshow', handlePageShow);
  };
}, []);

  async function login(username, password) {
    // Session auth: cookie set by Django login view
    await api.post("/api/auth/login/", { username, password });
    await loadMe();
  }

  async function signup(username, password, password2) {
    await api.post("/api/auth/signup/", { username, password, password2 });
    // auto-login after signup
    await login(username, password);
  }

async function logout() {
  try {
    await api.post("/api/auth/logout/");
  } finally {
    setUser(null);
    
    localStorage.clear();
    sessionStorage.clear();
    
    if ('caches' in window) {
      caches.keys().then(names => {
        names.forEach(name => caches.delete(name));
      });
    }
    
     window.location.href = '/';
  }
}

  const value = useMemo(() => ({ user, loading, login, signup, logout }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
