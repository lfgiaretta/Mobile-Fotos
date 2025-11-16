import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { Alert, FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { DiaryEntry } from '../types';
import { getEntries } from '../utils/storage';

export default function HomeScreen() {
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const router = useRouter();
  const { logout, resetPin } = useAuth();

  const loadEntries = async () => {
    try {
      const data = await getEntries();
      // Filtrar entradas válidas e ordenar por data
      const validEntries = data.filter(entry => 
        entry && entry.id && entry.title && entry.createdAt
      );
      const sorted = validEntries.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      setEntries(sorted);
    } catch (error) {
      console.error('Erro ao carregar entradas:', error);
      Alert.alert('Erro', 'Não foi possível carregar as entradas');
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadEntries();
    }, [])
  );

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const handleLogout = () => {
    Alert.alert(
      'Sair',
      'Deseja realmente sair?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Sair', onPress: logout },
      ]
    );
  };

  const handleResetPin = () => {
    Alert.alert(
      'Redefinir PIN',
      'Você deseja criar um novo PIN? Suas entradas do diário não serão afetadas.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Continuar',
          onPress: async () => {
            try {
              await resetPin();
              Alert.alert('Sucesso', 'Agora você pode criar um novo PIN');
            } catch {
              Alert.alert('Erro', 'Não foi possível redefinir o PIN');
            }
          },
        },
      ]
    );
  };

  const handleClearData = () => {
    Alert.alert(
      'Limpar Todos os Dados',
      '⚠️ Isso vai deletar TODAS as entradas e fotos. Esta ação não pode ser desfeita!',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Limpar Tudo',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.removeItem('@diary_entries');
              setEntries([]);
              Alert.alert('Sucesso', 'Todos os dados foram removidos');
            } catch {
              Alert.alert('Erro', 'Não foi possível limpar os dados');
            }
          },
        },
      ]
    );
  };

  const renderEntry = ({ item }: { item: DiaryEntry }) => {
    // Compatibilidade com entradas antigas que podem ter photoUri ao invés de photoUris
    const photoUri = item.photoUris?.[0] || (item as any).photoUri || '';
    
    return (
      <TouchableOpacity
        style={styles.entryCard}
        onPress={() => router.push(`/entry/${item.id}`)}
      >
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.thumbnail} />
        ) : (
          <View style={styles.thumbnail} />
        )}
        <View style={styles.entryInfo}>
          <Text style={styles.entryTitle} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={styles.entryDate}>{formatDate(item.createdAt)}</Text>
          {item.photoUris && item.photoUris.length > 1 && (
            <Text style={styles.photoCount}>📷 {item.photoUris.length} fotos</Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Meu Diário</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={handleClearData}>
            <Text style={styles.clearButton}>🗑️</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleResetPin}>
            <Text style={styles.resetPinButton}>Novo PIN</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleLogout}>
            <Text style={styles.logoutButton}>Sair</Text>
          </TouchableOpacity>
        </View>
      </View>

      {entries.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>📸</Text>
          <Text style={styles.emptyTitle}>Nenhuma entrada ainda</Text>
          <Text style={styles.emptySubtitle}>
            Toque no botão + para criar sua primeira entrada
          </Text>
        </View>
      ) : (
        <FlatList
          data={entries}
          renderItem={renderEntry}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
        />
      )}

      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/create')}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 15,
    alignItems: 'center',
  },
  resetPinButton: {
    color: '#FF9500',
    fontSize: 16,
    fontWeight: '600',
  },
  clearButton: {
    fontSize: 20,
  },
  logoutButton: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
  listContainer: {
    padding: 10,
  },
  entryCard: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 12,
    marginVertical: 5,
    marginHorizontal: 10,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  thumbnail: {
    width: 100,
    height: 100,
    backgroundColor: '#e0e0e0',
  },
  entryInfo: {
    flex: 1,
    padding: 15,
    justifyContent: 'center',
  },
  entryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  entryDate: {
    fontSize: 14,
    color: '#666',
  },
  photoCount: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 80,
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  fabText: {
    color: 'white',
    fontSize: 36,
    fontWeight: '300',
  },
});
