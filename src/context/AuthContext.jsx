import { createContext, useContext, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured, openedFromRecoveryLink } from '../lib/supabase.js';

const AuthContext = createContext(null);

// ---- Demo mode (no Supabase env vars): any email/password works ----
const demoUsers = {
  student: { id: 1, name: 'Aarav Patil', email: 'aarav@datamind.ai', role: 'student' },
  trainer: { id: 3, name: 'Rahul Deshmukh', email: 'rahul@datamind.ai', role: 'trainer' },
  admin: { id: 8, name: 'Admin User', email: 'admin@datamind.ai', role: 'admin' },
};

async function fetchProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, email, role, status')
    .eq('id', userId)
    .single();
  if (error) throw error;
  return data;
}

function statusError(profile) {
  if (profile.status === 'pending') return 'Your trainer account is waiting for admin approval.';
  if (profile.status === 'suspended') return 'Your account is suspended. Please contact the admin.';
  return null;
}

const toUser = (p) => ({ id: p.id, name: p.full_name || p.email, email: p.email, role: p.role });

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    if (isSupabaseConfigured) return null;
    const saved = localStorage.getItem('dm_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  // true while the user arrived from a password-reset email and must set a new password
  const [passwordRecovery, setPasswordRecovery] = useState(isSupabaseConfigured && openedFromRecoveryLink);

  // Keep the Supabase session in sync (page reload, token refresh, logout in another tab).
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (!data.session) setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      if (event === 'PASSWORD_RECOVERY') setPasswordRecovery(true);
      setSession(s);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  // Load the profile (role) whenever the logged-in user changes.
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    if (!session) { setUser(null); setLoading(false); return; }
    let cancelled = false;
    fetchProfile(session.user.id)
      .then((p) => {
        if (cancelled) return;
        // (keep a pending account's recovery session alive so it can still set a new password)
        if (statusError(p)) { if (!passwordRecovery) supabase.auth.signOut(); setUser(null); }
        else setUser(toUser(p));
      })
      .catch(() => !cancelled && setUser(null))
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, [session?.user?.id]);

  const login = async (email, password, role) => {
    if (!isSupabaseConfigured) {
      const u = { ...demoUsers[role], email: email || demoUsers[role].email };
      localStorage.setItem('dm_user', JSON.stringify(u));
      setUser(u);
      return u;
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    const p = await fetchProfile(data.user.id);
    const msg = statusError(p);
    if (msg) { await supabase.auth.signOut(); throw new Error(msg); }
    const u = toUser(p);
    setUser(u);
    return u;
  };

  // Returns a message to show; the user still has to log in (or confirm email first).
  const signup = async ({ name, email, password, role }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name, role }, // DB trigger only accepts student/trainer
        emailRedirectTo: window.location.origin,
      },
    });
    if (error) throw error;
    if (role === 'trainer') {
      if (data.session) await supabase.auth.signOut();
      return 'Trainer account created. You can log in after an admin approves it.';
    }
    if (!data.session) return 'Account created! Check your email and click the confirmation link, then log in.';
    return null; // logged in straight away (email confirmation disabled)
  };

  // Sends the reset email; its link opens /forgot-password with a recovery session.
  const resetPassword = async (email) => {
    if (!isSupabaseConfigured) throw new Error('Password reset is not available in demo mode.');
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/forgot-password`,
    });
    if (error) throw error;
  };

  // Call from the recovery page (or a logged-in settings page).
  const updatePassword = async (password) => {
    if (!isSupabaseConfigured) throw new Error('Password change is not available in demo mode.');
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw error;
    setPasswordRecovery(false);
  };

  const logout = async () => {
    if (isSupabaseConfigured) await supabase.auth.signOut();
    localStorage.removeItem('dm_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, resetPassword, updatePassword, passwordRecovery, demoMode: !isSupabaseConfigured }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
