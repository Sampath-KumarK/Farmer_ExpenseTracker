import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Set API base URL
  const API_URL = 'http://localhost:5000/api';
  axios.defaults.baseURL = API_URL;

  // Initialize auth state
  useEffect(() => {
    const initializeAuth = async () => {
      const storedUser = localStorage.getItem('agri_user');
      if (storedUser) {
        try {
          const parsed = JSON.parse(storedUser);
          setUser(parsed);
          // Set default authorization header
          axios.defaults.headers.common['Authorization'] = `Bearer ${parsed.token}`;
        } catch (error) {
          console.error('Failed to parse user from localStorage', error);
          localStorage.removeItem('agri_user');
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  useEffect(() => {
    const handleGoogleRedirect = async () => {
      const params = new URLSearchParams(window.location.search);
      const token = params.get('token');

      if (token) {
        try {
          // 1. Set token for subsequent requests
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

          // 2. Fetch user profile
          const res = await axios.get('/auth/profile');

          if (res.data.success) {
            // 3. Combine token with user data and store
            const userData = { ...res.data.data, token };
            setUser(userData);
            localStorage.setItem('agri_user', JSON.stringify(userData));

            // 4. Clean URL and navigate
            window.history.replaceState({}, document.title, '/');
            // You might want to navigate to a specific page, e.g., '/dashboard'
          }
        } catch (error) {
          console.error('Failed to handle Google redirect:', error);
          // Clear any potentially bad token
          localStorage.removeItem('agri_user');
          delete axios.defaults.headers.common['Authorization'];
        } finally {
          setLoading(false);
        }
      }
    };

    handleGoogleRedirect();
  }, []);

  // Login handler
  const login = async (email, password) => {
    try {
      const res = await axios.post('/auth/login', { email, password });
      if (res.data.success) {
        const userData = res.data.data;
        setUser(userData);
        localStorage.setItem('agri_user', JSON.stringify(userData));
        axios.defaults.headers.common['Authorization'] = `Bearer ${userData.token}`;
        return { success: true };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed. Please check your credentials.',
      };
    }
  };

  // Register handler
  const register = async (name, email, password, phone, language, farmName, location) => {
    try {
      const res = await axios.post('/auth/register', {
        name,
        email,
        password,
        phone,
        language,
        farmName,
        location,
      });
      if (res.data.success) {
        const userData = res.data.data;
        setUser(userData);
        localStorage.setItem('agri_user', JSON.stringify(userData));
        axios.defaults.headers.common['Authorization'] = `Bearer ${userData.token}`;
        return { success: true };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed.',
      };
    }
  };

  // Update profile handler
  const updateProfile = async (profileData) => {
    try {
      const res = await axios.put('/auth/profile', profileData);
      if (res.data.success) {
        const updatedData = res.data.data;
        // Keep the existing token if it's not returned or merge them
        const mergedData = { ...user, ...updatedData };
        setUser(mergedData);
        localStorage.setItem('agri_user', JSON.stringify(mergedData));
        axios.defaults.headers.common['Authorization'] = `Bearer ${mergedData.token}`;
        return { success: true };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update profile.',
      };
    }
  };

  // Logout handler
  const logout = () => {
    setUser(null);
    localStorage.removeItem('agri_user');
    delete axios.defaults.headers.common['Authorization'];
  };

  const value = {
    user,
    loading,
    login,
    register,
    updateProfile,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
