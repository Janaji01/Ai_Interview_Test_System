import { createContext, useContext, useEffect, useState } from 'react';
import { supabase, supabaseUrl, supabaseAnonKey } from '../services/supabaseClient';
import { otpService } from '../services/otpService';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkSession = async () => {
      try {
        if (!supabaseUrl || !supabaseAnonKey) {
          throw new Error('Supabase credentials missing');
        }
        const { data: { session } } = await supabase.auth.getSession();
        setUser(session?.user ?? null);
      } catch (err) {
        console.error('Session check failed:', err.message);
      } finally {
        setLoading(false);
      }
    };

    checkSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription?.unsubscribe();
  }, []);

  const signIn = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    
    // Log the login event
    if (data?.user) {
      const { error: logError } = await insertLog(data.user.id, data.user.email, data.user.user_metadata?.username || '', 'login');
      if (logError) {
        console.error('Login log insert failed:', logError);
      }
    }
    return data;
  };

  /**
   * CUSTOM SIGNUP (PHASE 1): 
   * Sends the OTP via EmailJS instead of Supabase's built-in mailer.
   */
  const signUp = async (email) => {
    // Generate and send the 6-digit code via EmailJS
    return await otpService.sendVerificationCode(email);
  };

  /**
   * CUSTOM SIGNUP (PHASE 2): 
   * Verifies the code against the 'verifications' table.
   */
  const verifyCustomCode = async (email, code) => {
    return await otpService.verifyCode(email, code);
  };

  /**
   * CUSTOM SIGNUP (PHASE 3): 
   * Finalizes account creation in Supabase AFTER verification.
   */
  const finalizeSignup = async (email, password, username) => {
    const { data, error } = await supabase.auth.signUp({ 
      email, 
      password,
      options: {
        data: { username }
      }
    });

    if (error) throw error;
    
    if (data?.user) {
      if (!data.session) {
         console.warn('No session returned after signup. Email confirmation might be enabled. RLS will likely block logging.');
      }
      const { error: logError } = await insertLog(data.user.id, data.user.email, username || '', 'signup_completed');
      if (logError) {
        console.error('Signup log insert failed:', logError);
      }
    }
    return data;
  };

  const insertLog = async (userId, userEmail, username, eventType) => {
    return await supabase.from('user_logs').insert({
      user_id: userId,
      user_email: userEmail,
      username: username || '',
      event_type: eventType
    });
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ 
      user, loading, signIn, signUp, verifyCustomCode, finalizeSignup, signOut 
    }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
