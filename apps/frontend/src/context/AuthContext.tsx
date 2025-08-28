import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

interface User {
  id: string;
  name: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const navigate = useNavigate();

  // Safe localStorage parsing
  const getStoredUser = (): User | null => {
    const stored = localStorage.getItem('user');
    if (!stored) return null;
    try {
      return JSON.parse(stored);
    } catch {
      return null; // if parse fails
    }
  };

  const [user, setUser] = useState<User | null>(getStoredUser());
  const [token, setToken] = useState<string | null>(localStorage.getItem('token') || null);

const register = async (name: string, email: string, password: string) => {
  try {
    const res = await axios.post('http://localhost:4000/users', { name, email, password });
    const userData = res.data;

    const loginRes = await axios.post('http://localhost:4000/auth/login', { email, password });
    const { access_token } = loginRes.data;

    const payload: any = JSON.parse(atob(access_token.split('.')[1]));
    const userWithName = {
      ...userData,
      username: payload.username,
    };

    setUser(userWithName);
    setToken(access_token);
    localStorage.setItem('user', JSON.stringify(userWithName));
    localStorage.setItem('token', access_token);

    navigate('/dashboard');
  } catch (err) {
    console.error('Registration failed', err);
    throw err;
  }
};


const login = async (email: string, password: string) => {
  try {
    const res = await axios.post('http://localhost:4000/auth/login', { email, password });
    const { access_token, user: userData } = res.data;

    // Extract username from JWT payload
    const payload: any = JSON.parse(atob(access_token.split('.')[1]));
    const userWithName = {
      ...userData,
      username: payload.username, // add username
    };

    setUser(userWithName);
    setToken(access_token);
    localStorage.setItem('user', JSON.stringify(userWithName));
    localStorage.setItem('token', access_token);

    navigate('/dashboard');
  } catch (err) {
    console.error('Login failed', err);
    throw err;
  }
};


  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};