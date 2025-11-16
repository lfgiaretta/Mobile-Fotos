import React, { useState } from 'react';
import { Alert, Keyboard, StyleSheet, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
import { useAuth } from '../contexts/AuthContext';

export default function LoginScreen() {
  const [pin, setPin] = useState('');
  const { validatePin, resetPin } = useAuth();

  const handleLogin = async () => {
    if (pin.length < 4) {
      Alert.alert('Erro', 'Digite seu PIN');
      return;
    }

    const valid = await validatePin(pin);
    if (!valid) {
      Alert.alert('Erro', 'PIN incorreto');
      setPin('');
    }
  };

  const handleResetPin = () => {
    Alert.alert(
      'Redefinir PIN',
      'Você tem certeza que deseja redefinir seu PIN? Isso não afetará suas entradas do diário.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Redefinir',
          style: 'destructive',
          onPress: async () => {
            try {
              await resetPin();
              Alert.alert('Sucesso', 'PIN redefinido! Crie um novo PIN.');
            } catch {
              Alert.alert('Erro', 'Não foi possível redefinir o PIN');
            }
          },
        },
      ]
    );
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={styles.container}>
        <Text style={styles.title}>📸</Text>
        <Text style={styles.appName}>Diário Fotográfico</Text>
        <Text style={styles.subtitle}>Digite seu PIN para acessar</Text>

        <TextInput
          style={styles.input}
          placeholder="PIN"
          placeholderTextColor="#999"
          value={pin}
          onChangeText={setPin}
          keyboardType="numeric"
          maxLength={6}
          secureTextEntry
          autoFocus
        />

        <TouchableOpacity style={styles.button} onPress={handleLogin}>
          <Text style={styles.buttonText}>Entrar</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.resetButton} onPress={handleResetPin}>
          <Text style={styles.resetButtonText}>Esqueci meu PIN</Text>
        </TouchableOpacity>
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 80,
    textAlign: 'center',
    marginBottom: 20,
  },
  appName: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 30,
    color: '#666',
  },
  input: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    fontSize: 18,
    marginBottom: 15,
    borderWidth: 2,
    borderColor: '#007AFF',
    textAlign: 'center',
    letterSpacing: 10,
    color: '#333',
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  resetButton: {
    marginTop: 20,
    padding: 10,
  },
  resetButtonText: {
    color: '#007AFF',
    fontSize: 16,
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
});
