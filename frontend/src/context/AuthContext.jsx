import { createContext, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosClient, { setAuthToken, setUnauthorizedHandler } from '../api/axiosClient';

const STORAGE_KEY = 'spectrum-auth';
const EMPTY_SESSION = { token: null, username: null, role: null };

// Only decides what the UI shows; the backend verifies the signature.
function isTokenLive(token) {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(payload)).exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

// localStorage can throw when the browser blocks it; the in-memory session still works.
function readSession() {
  try {
    const { token, username, role } = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return isTokenLive(token) ? { token, username, role } : EMPTY_SESSION;
  } catch {
    return EMPTY_SESSION;
  }
}

function writeSession(session) {
  try {
    if (session.token) localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignored: see readSession.
  }
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [session, setSession] = useState(() => {
    const stored = readSession();
    setAuthToken(stored.token);
    return stored;
  });

  function applySession(next) {
    setAuthToken(next.token);
    setSession(next);
  }

  async function login(username, password) {
    const { data } = await axiosClient.post('/auth/login', { username, password });
    const next = { token: data.token, username: data.username, role: data.role };
    writeSession(next);
    applySession(next);
  }

  function logout() {
    writeSession(EMPTY_SESSION);
    applySession(EMPTY_SESSION);
    navigate('/login', { replace: true });
  }

  function isAuthenticated() {
    return isTokenLive(session.token);
  }

  useEffect(() => {
    setUnauthorizedHandler(logout);
  });

  // Follow a login or logout made in another tab. A null key means storage was cleared.
  useEffect(() => {
    function onStorage(event) {
      if (event.key === STORAGE_KEY || event.key === null) applySession(readSession());
    }
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return (
    <AuthContext.Provider value={{ ...session, login, logout, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
