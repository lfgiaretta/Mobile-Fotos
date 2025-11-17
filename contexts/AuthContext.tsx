import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { AuthContextType, User } from '../types';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USER_KEY = '@diary_user';
const PASSWORD_KEY = '@diary_password';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [hasAccount, setHasAccount] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAccount();
  }, []);

  const checkAccount = async () => {
    try {
      const savedUser = await AsyncStorage.getItem(USER_KEY);
      if (savedUser) {
        setHasAccount(true);
        setUser(JSON.parse(savedUser));
      }
    } catch (error) {
      console.error('Erro ao verificar conta:', error);
    } finally {
      setLoading(false);
    }
  };

  const register = async (email: string, password: string, name: string): Promise<boolean> => {
    try {
      // Validar email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return false;
      }

      // Validar senha (mínimo 6 caracteres)
      if (password.length < 6) {
        return false;
      }

      const newUser: User = {
        email: email.toLowerCase(),
        name,
      };

      await AsyncStorage.setItem(USER_KEY, JSON.stringify(newUser));
      await AsyncStorage.setItem(PASSWORD_KEY, password); // Em produção, usar hash
      
      setUser(newUser);
      setHasAccount(true);
      setIsAuthenticated(true);
      return true;
    } catch (error) {
      console.error('Erro ao criar conta:', error);
      return false;
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const savedUser = await AsyncStorage.getItem(USER_KEY);
      const savedPassword = await AsyncStorage.getItem(PASSWORD_KEY);
      
      if (!savedUser || !savedPassword) {
        return false;
      }

      const userData: User = JSON.parse(savedUser);
      
      if (userData.email.toLowerCase() === email.toLowerCase() && savedPassword === password) {
        setUser(userData);
        setIsAuthenticated(true);
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Erro ao fazer login:', error);
      return false;
    }
  };

  const logout = () => {
    setIsAuthenticated(false);
  };

  const resetAccount = async () => {
    try {
      await AsyncStorage.removeItem(USER_KEY);
      await AsyncStorage.removeItem(PASSWORD_KEY);
      setHasAccount(false);
      setUser(null);
      setIsAuthenticated(false);
    } catch (error) {
      console.error('Erro ao resetar conta:', error);
      throw error;
    }
  };

  const updateUser = async (updatedUser: User) => {
    try {
      await AsyncStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
      setUser(updatedUser);
    } catch (error) {
      console.error('Erro ao atualizar usuário:', error);
      throw error;
    }
  };

  if (loading) {
    return null; // Ou um componente de loading
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, hasAccount, user, register, login, logout, resetAccount, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
};
