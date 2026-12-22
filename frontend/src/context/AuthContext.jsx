// context/AuthContext.jsx - who is logged in, shared with the whole app
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi, refreshSession, setAccessToken, setSessionLostHandler } from '../api/client.js';
import { useNotice } from './NoticeContext.jsx';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const notify = useNotice();
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true); // true until the cookie has been tried

  useEffect(() => {
    setSessionLostHandler(() => setUser(null));
    refreshSession()
      .then((session) => setUser(session?.user ?? null))
      .catch((err) => {
        if (err.status !== 401) notify('error', err.message);
      })
      .finally(() => setChecking(false));
  }, [notify]);

  const startSession = useCallback((session) => {
    setAccessToken(session.token);
    setUser(session.user);
    notify('success', `Logged in as ${session.user.name}`);
  }, [notify]);

  const value = useMemo(() => ({
    user,
    checking,
    login: async (form) => startSession(await authApi.login(form)),
    signup: async (form) => startSession(await authApi.signup(form)),
    logout: async () => {
      await authApi.logout(); // the server has to clear the HttpOnly cookie
      setAccessToken(null);
      setUser(null);
    },
  }), [user, checking, startSession]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
