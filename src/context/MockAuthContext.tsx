import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// Define User Type
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'alumni' | 'superadmin';
  avatar?: string;
  status?: 'pending_approval' | 'verified' | 'rejected';
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, role: 'admin' | 'alumni' | 'superadmin') => void; // Modified for custom login
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check local storage on load
    const savedUser = localStorage.getItem('mockUser');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setIsLoading(false);
  }, []);

  const login = (email: string, role: 'admin' | 'alumni' | 'superadmin') => {
    setIsLoading(true);
    
    // Simulate Network Delay
    setTimeout(() => {
      let mockUser: User;
      
      if (role === 'admin') {
        mockUser = { id: '1', name: 'Admin User', email, role: 'admin', avatar: 'https://ui-avatars.com/api/?name=Admin' };
      } else if (role === 'superadmin') {
        mockUser = { id: '2', name: 'IT Head', email, role: 'superadmin', avatar: 'https://ui-avatars.com/api/?name=Super+Admin' };
      } else {
        mockUser = { id: '3', name: 'Alumni Student', email, role: 'alumni', status: 'verified', avatar: 'https://ui-avatars.com/api/?name=Alumni' };
      }

      setUser(mockUser);
      localStorage.setItem('mockUser', JSON.stringify(mockUser));
      setIsLoading(false);
    }, 1000); // 1 second fake loading
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('mockUser');
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};