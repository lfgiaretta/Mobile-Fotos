import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';

function RootLayoutNav() {
  const colorScheme = useColorScheme();
  const { isAuthenticated, hasAccount } = useAuth();

  // Se não estiver autenticado, mostrar telas de autenticação
  if (!isAuthenticated) {
    if (!hasAccount) {
      return <RegisterScreen />;
    }
    return <LoginScreen />;
  }

  // Se autenticado, mostrar navegação principal com tabs
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen 
          name="(tabs)" 
          options={{ 
            headerShown: false,
          }} 
        />
        <Stack.Screen 
          name="index"
          options={{ 
            headerShown: false,
          }} 
        />
        <Stack.Screen 
          name="create" 
          options={{ 
            presentation: 'modal',
            headerShown: false,
            animation: 'slide_from_bottom',
          }} 
        />
        <Stack.Screen 
          name="entry/[id]" 
          options={{ 
            presentation: 'card',
            headerShown: false,
            animation: 'default',
          }} 
        />
        <Stack.Screen 
          name="edit/[id]" 
          options={{ 
            presentation: 'modal',
            headerShown: false,
            animation: 'slide_from_bottom',
          }} 
        />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootLayoutNav />
    </AuthProvider>
  );
}
