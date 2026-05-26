'use client';

import React, { createContext, useState, useEffect, useCallback } from 'react';
import { supabase, type Database } from '@/lib/supabase';

export type User = Database['public']['Tables']['users']['Row'] | null;

interface AuthContextType {
  user: User;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    let timeoutId: NodeJS.Timeout;

    const checkUser = async () => {
      try {
        // Set timeout di 5 detik
        timeoutId = setTimeout(() => {
          if (mounted) {
            console.warn('Auth check timeout');
            setLoading(false);
          }
        }, 5000);

        const { data, error } = await supabase.auth.getUser();
        
        if (timeoutId) clearTimeout(timeoutId);
        
        if (error) {
          console.warn('Auth check error:', error.message);
          if (mounted) setLoading(false);
          return;
        }

        if (mounted) {
          if (data.user) {
            setUser(data.user as unknown as User);
          }
          setLoading(false);
        }
      } catch (error: any) {
        console.error('Auth check failed:', error?.message || error);
        if (timeoutId) clearTimeout(timeoutId);
        if (mounted) setLoading(false);
      }
    };

    checkUser();

    // Subscribe ke auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (mounted) {
          if (session?.user) {
            setUser(session.user as unknown as User);
          } else {
            setUser(null);
          }
        }
      }
    );

    return () => {
      mounted = false;
      if (timeoutId) clearTimeout(timeoutId);
      subscription?.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    try {
      setLoading(true);
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const signUp = useCallback(async (email: string, password: string) => {
    try {
      setLoading(true);
      const { error } = await supabase.auth.signUp({
        email,
        password,
      });
      if (error) throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      setLoading(true);
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
