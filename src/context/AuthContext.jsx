import { createContext, useContext, useState } from 'react';
import * as auth from '../services/authService.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => auth.currentSession());

  const value = {
    user,
    login: async (email, password) => { const u = await auth.login(email, password); setUser(u); return u; },
    register: async (data) => { const u = await auth.register(data); setUser(u); return u; },
    logout: () => { auth.logout(); setUser(null); },
    requestPasswordReset: auth.requestPasswordReset,
    resetPassword: auth.resetPassword,
    changePassword: (current, next) => auth.changePassword(user.email, current, next),
    updateUser: (patch) => setUser(auth.updateSessionUser(patch)),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
export const homeFor = (role) => `/${role}/dashboard`;
