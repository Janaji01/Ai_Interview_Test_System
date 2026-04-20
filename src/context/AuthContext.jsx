import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../services/supabaseClient';
import { otpService } from '../services/otpService';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  // Start as null user, not loading — app renders immediately
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Silently check session in background — does NOT block rendering
    supabase.auth.getSession()
      .then(({ data: { session } }) => {
        setUser(session?.user ?? null);
      })
      .catch((err) => {
        console.warn('Session check failed (network issue):', err.message);
      });

    // Listen for auth state changes (login, logout, token refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription?.unsubscribe();
  }, []);

  /* ── SIGN IN ── */
  const signIn = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;

    // Log event (non-blocking — don't throw if this fails)
    if (data?.user) {
      supabase.from('user_logs').insert({
        user_id:    data.user.id,
        user_email: data.user.email,
        username:   data.user.user_metadata?.username || '',
        event_type: 'login',
      }).then(({ error: e }) => e && console.warn('Login log failed:', e.message));
    }
    return data;
  };

  /* ── SIGNUP PHASE 1: Send OTP via EmailJS, store in sessionStorage ── */
  const signUp = async (email) => {
    return await otpService.sendVerificationCode(email);
  };

  /* ── SIGNUP PHASE 2: Verify OTP from sessionStorage ── */
  const verifyCustomCode = async (email, code) => {
    return await otpService.verifyCode(email, code);
  };

  /* ── SIGNUP PHASE 3: Create Supabase account with username stored in metadata ── */
  const finalizeSignup = async (email, password, username) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { username }, // stored in user_metadata, accessible on every login
      },
    });

    if (error) throw error;

    // Log signup (non-blocking)
    if (data?.user) {
      supabase.from('user_logs').insert({
        user_id:    data.user.id,
        user_email: data.user.email,
        username:   username || '',
        event_type: 'signup_completed',
      }).then(({ error: e }) => e && console.warn('Signup log failed:', e.message));
    }

    return data;
  };

  /* ── SIGN OUT ── */
  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      username: user?.user_metadata?.username || '',
      signIn,
      signUp,
      verifyCustomCode,
      finalizeSignup,
      signOut,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
