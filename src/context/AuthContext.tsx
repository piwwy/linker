import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../services/supabaseClient';

// Define the shape of the context
interface AuthContextType {
  user: any;
  isAuthenticated: boolean;
  isLoading: boolean;
  role: string | null;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  role: null,
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any>(null);
  const [role, setRole] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Helper to fetch role from profiles table
  const fetchRole = async (userId: string) => {
    try {
      // FIX: Tinanggal natin ang 'error' kase di naman ginagamit. "data" lang ang kinuha natin.
      const { data } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', userId)
        .single();
      
      if (data) return data.role;
      return 'alumni'; // Default fallback
    } catch (error) {
      console.error("Error fetching role:", error);
      return null;
    }
  };

  useEffect(() => {
    let mounted = true;

    // 1. Check active session immediately on load
    const initializeAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session?.user) {
          setUser(session.user);
          const userRole = await fetchRole(session.user.id);
          if (mounted) setRole(userRole);
        } else {
          // No session found
          if (mounted) {
            setUser(null);
            setRole(null);
          }
        }
      } catch (error) {
        console.error("Auth initialization error:", error);
      } finally {
        // PINAKA-IMPORTANTE: Kahit may error o wala, tigil ang loading!
        if (mounted) setIsLoading(false);
      }
    };

    initializeAuth();

    // 2. Listen for changes (Login, Logout, Auto-refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        setUser(session.user);
        const userRole = await fetchRole(session.user.id);
        if (mounted) {
          setRole(userRole);
          setIsLoading(false); // Stop loading immediately on login
        }
      } else {
        if (mounted) {
          setUser(null);
          setRole(null);
          setIsLoading(false); // Stop loading immediately on logout
        }
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Force loading to false after 2 seconds (Safety Valve para hindi ma-stuck forever)
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  const value = {
    user,
    role,
    isAuthenticated: !!user,
    isLoading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};