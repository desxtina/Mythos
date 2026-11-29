import axios from "axios";

export const api = axios.create({
  baseURL: "http://localhost:8000",
  withCredentials: true,
});

// Function to get CSRF token from Django
export async function ensureCSRFToken() {
  const csrfToken = getCookie('csrftoken');
  
  if (csrfToken) {
    api.defaults.headers.common['X-CSRFToken'] = csrfToken;
  } else {
    try {
      await api.get('/api/auth/csrf/'); // Create this endpoint or use any GET endpoint
      const newToken = getCookie('csrftoken');
      if (newToken) {
        api.defaults.headers.common['X-CSRFToken'] = newToken;
      }
    } catch (error) {
      console.warn('Could not get CSRF token:', error);
    }
  }
}

// Helper function to get cookie value
function getCookie(name) {
  let cookieValue = null;
  if (document.cookie && document.cookie !== '') {
    const cookies = document.cookie.split(';');
    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i].trim();
      if (cookie.substring(0, name.length + 1) === (name + '=')) {
        cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
        break;
      }
    }
  }
  return cookieValue;
}

ensureCSRFToken();

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - user's session expired or they logged out
      console.log('Session expired or user logged out');
      
      // Clear local state
      localStorage.clear();
      sessionStorage.clear();
      
      // Redirect to login page
      if (window.location.pathname !== '/login' && 
          window.location.pathname !== '/signup') {
        window.location.href = '/login?session=expired';
      }
    }
    return Promise.reject(error);
  }
);