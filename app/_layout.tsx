import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import CreatePinScreen from '../screens/CreatePinScreen';
import LoginScreen from '../screens/LoginScreen';

function RootLayoutNav() {
  const colorScheme = useColorScheme();
  const { isAuthenticated, hasPin } = useAuth();

  // Se não estiver autenticado, mostrar telas de autenticação
  if (!isAuthenticated) {
    if (!hasPin) {
      return <CreatePinScreen />;
    }
    return <LoginScreen />;
  }

  // Se autenticado, mostrar navegação principal
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="create" />
        <Stack.Screen name="entry/[id]" />
        <Stack.Screen name="edit/[id]" />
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
