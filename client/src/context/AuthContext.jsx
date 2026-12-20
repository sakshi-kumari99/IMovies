import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('imovies_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
    } catch {
      localStorage.removeItem('imovies_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('imovies_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('imovies_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('imovies_token');
    setUser(null);
  };

  const updateUser = (updated) => setUser(updated);

  const toggleWishlist = async (movieId) => {
    if (!user) return { requiresAuth: true };
    const { data } = await api.post(`/auth/wishlist/${movieId}`);
    setUser((prev) => ({ ...prev, wishlist: data.wishlist }));
    return data;
  };

  const isWishlisted = (movieId) => {
    if (!user?.wishlist) return false;
    return user.wishlist.some((item) => (typeof item === 'string' ? item === movieId : item._id === movieId));
  };

  const markNotificationsRead = async () => {
    if (!user) return;
    const { data } = await api.put('/auth/notifications/read');
    setUser((prev) => ({ ...prev, notifications: data.notifications }));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        loadUser,
        updateUser,
        toggleWishlist,
        isWishlisted,
        markNotificationsRead,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
