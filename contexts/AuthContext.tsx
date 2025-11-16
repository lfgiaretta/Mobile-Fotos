import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { AuthContextType } from '../types';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const PIN_KEY = '@diary_pin';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [hasPin, setHasPin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkPin();
  }, []);

  const checkPin = async () => {
    try {
      const savedPin = await AsyncStorage.getItem(PIN_KEY);
      setHasPin(!!savedPin);
    } catch (error) {
      console.error('Erro ao verificar PIN:', error);
    } finally {
      setLoading(false);
    }
  };

  const createPin = async (pin: string): Promise<boolean> => {
    try {
      await AsyncStorage.setItem(PIN_KEY, pin);
      setHasPin(true);
      setIsAuthenticated(true);
      return true;
    } catch (error) {
      console.error('Erro ao criar PIN:', error);
      return false;
    }
  };

  const validatePin = async (pin: string): Promise<boolean> => {
    try {
      const savedPin = await AsyncStorage.getItem(PIN_KEY);
      if (savedPin === pin) {
        setIsAuthenticated(true);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Erro ao validar PIN:', error);
      return false;
    }
  };

  const logout = () => {
    setIsAuthenticated(false);
  };

  const resetPin = async () => {
    try {
      await AsyncStorage.removeItem(PIN_KEY);
      setHasPin(false);
      setIsAuthenticated(false);
    } catch (error) {
      console.error('Erro ao resetar PIN:', error);
      throw error;
    }
  };

  if (loading) {
    return null; // Ou um componente de loading
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, hasPin, createPin, validatePin, logout, resetPin }}>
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
