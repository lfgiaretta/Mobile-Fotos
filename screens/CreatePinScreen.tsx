import React, { useState } from 'react';
import { Alert, Keyboard, StyleSheet, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
import { useAuth } from '../contexts/AuthContext';

export default function CreatePinScreen() {
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const { createPin } = useAuth();

  const handleCreatePin = async () => {
    if (pin.length < 4 || pin.length > 6) {
      Alert.alert('Erro', 'O PIN deve ter entre 4 e 6 dígitos');
      return;
    }

    if (pin !== confirmPin) {
      Alert.alert('Erro', 'Os PINs não coincidem');
      return;
    }

    const success = await createPin(pin);
    if (success) {
      Alert.alert('Sucesso', 'PIN criado com sucesso!');
    } else {
      Alert.alert('Erro', 'Não foi possível criar o PIN');
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={styles.container}>
        <Text style={styles.title}>Criar PIN</Text>
        <Text style={styles.subtitle}>Crie um PIN de 4 a 6 dígitos para proteger seu diário</Text>

        <TextInput
          style={styles.input}
          placeholder="Digite seu PIN"
          placeholderTextColor="#999"
          value={pin}
          onChangeText={setPin}
          keyboardType="numeric"
          maxLength={6}
          secureTextEntry
        />

        <TextInput
          style={styles.input}
          placeholder="Confirme seu PIN"
          placeholderTextColor="#999"
          value={confirmPin}
          onChangeText={setConfirmPin}
          keyboardType="numeric"
          maxLength={6}
          secureTextEntry
        />

        <TouchableOpacity style={styles.button} onPress={handleCreatePin}>
          <Text style={styles.buttonText}>Criar PIN</Text>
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
    fontSize: 28,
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
    marginTop: 10,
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
});
