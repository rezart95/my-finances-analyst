import React, { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => {
    const savedToken = localStorage.getItem('token');
    console.log('AuthProvider: Initial token from localStorage:', savedToken);
    return savedToken;
  });
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    console.log('AuthProvider: Initial user from localStorage:', savedUser);
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    console.log('AuthProvider: Token or user changed. Token:', token, 'User:', user);
    if (token) localStorage.setItem('token', token);
    else localStorage.removeItem('token');
    if (user) localStorage.setItem('user', JSON.stringify(user));
    else localStorage.removeItem('user');
  }, [token, user]);

  const login = (newToken, userData) => {
    console.log('AuthProvider: Login called with token:', newToken, 'userData:', userData);
    setToken(newToken);
    setUser(userData);
  };

  const logout = () => {
    console.log('AuthProvider: Logout called');
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider value={{ token, user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
