import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAccount } from 'wagmi';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const { address, isConnected } = useAccount();
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [authMethod, setAuthMethod] = useState(null);

  useEffect(() => {
    if (isConnected && address && !user) {
      authenticateUser('wallet', { wallet_address: address });
    }
  }, [isConnected, address, user]);

  const authenticateUser = async (method, credentials) => {
    setIsLoading(true);
    try {
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/auth/connect`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });

      if (!response.ok) throw new Error('Authentication failed');

      const userData = await response.json();
      setUser(userData);
      setAuthMethod(method);
      
      localStorage.setItem('auth_user', JSON.stringify(userData));
      localStorage.setItem('auth_method', method);
      
      return userData;
    } catch (error) {
      console.error('Authentication error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const connectDiscord = async () => {
    const mockDiscordData = {
      discord_id: `discord_${Date.now()}`,
      username: 'DiscordUser#1234',
      email: 'user@discord.com'
    };
    return authenticateUser('discord', mockDiscordData);
  };

  const connectTwitter = async () => {
    const mockTwitterData = {
      twitter_id: `twitter_${Date.now()}`,
      username: '@TwitterUser',
      email: 'user@twitter.com'
    };
    return authenticateUser('twitter', mockTwitterData);
  };

  const connectGoogle = async () => {
    const mockGoogleData = {
      google_id: `google_${Date.now()}`,
      username: 'Google User',
      email: 'user@gmail.com'
    };
    return authenticateUser('google', mockGoogleData);
  };

  const logout = () => {
    setUser(null);
    setAuthMethod(null);
    localStorage.removeItem('auth_user');
    localStorage.removeItem('auth_method');
  };

  useEffect(() => {
    const storedUser = localStorage.getItem('auth_user');
    const storedMethod = localStorage.getItem('auth_method');
    
    if (storedUser && storedMethod) {
      try {
        setUser(JSON.parse(storedUser));
        setAuthMethod(storedMethod);
      } catch (error) {
        console.error('Failed to parse stored user data');
        localStorage.removeItem('auth_user');
        localStorage.removeItem('auth_method');
      }
    }
  }, []);

  const value = {
    user,
    authMethod,
    isLoading,
    isAuthenticated: !!user,
    authenticateUser,
    connectDiscord,
    connectTwitter,
    connectGoogle,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;