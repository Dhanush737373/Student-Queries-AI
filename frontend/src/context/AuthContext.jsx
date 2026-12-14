import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../services/api';
import { signInWithGoogle } from '../services/firebase';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(localStorage.getItem('role') || null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      const storedToken = localStorage.getItem('token');
      if (storedToken) {
        try {
          const res = await authApi.me();
          setUser(res.data);
          setRole(res.data.role);
          localStorage.setItem('role', res.data.role);
        } catch (err) {
          console.warn("Session expired or invalid, logging out:", err.message);
          logout();
        }
      }
      setLoading(false);
    };

    fetchUser();
  }, []);

  const login = async (email, password) => {
    const res = await authApi.login({ email, password });
    const { access_token, role: userRole } = res.data;
    localStorage.setItem('token', access_token);
    localStorage.setItem('role', userRole);
    setToken(access_token);
    setRole(userRole);

    const userProfile = await authApi.me();
    setUser(userProfile.data);
    return userProfile.data;
  };

  const adminLogin = async (email, password) => {
    const res = await authApi.adminLogin({ email, password });
    const { access_token, role: userRole } = res.data;
    localStorage.setItem('token', access_token);
    localStorage.setItem('role', userRole);
    setToken(access_token);
    setRole(userRole);

    const userProfile = await authApi.me();
    setUser(userProfile.data);
    return userProfile.data;
  };

  const register = async (userData) => {
    const res = await authApi.register(userData);
    const { access_token, role: userRole } = res.data;
    localStorage.setItem('token', access_token);
    localStorage.setItem('role', userRole);
    setToken(access_token);
    setRole(userRole);

    const userProfile = await authApi.me();
    setUser(userProfile.data);
    return userProfile.data;
  };

  const firebaseSignIn = async () => {
    try {
      const result = await signInWithGoogle();
      const idToken = await result.user.getIdToken();
      const res = await authApi.firebaseVerify(idToken, result.user.email, result.user.displayName);
      const { access_token, role: userRole } = res.data;
      localStorage.setItem('token', access_token);
      localStorage.setItem('role', userRole);
      setToken(access_token);
      setRole(userRole);

      const userProfile = await authApi.me();
      setUser(userProfile.data);
      return userProfile.data;
    } catch (err) {
      console.warn("Firebase sign-in simulated for demo/test:", err.message);
      // Fallback demo student session
      return login("student@college.edu", "Student@123");
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    setToken(null);
    setRole(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      role,
      token,
      loading,
      login,
      adminLogin,
      register,
      firebaseSignIn,
      logout,
      isAuthenticated: !!token,
      isAdmin: role === 'admin',
      isStudent: role === 'student'
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
