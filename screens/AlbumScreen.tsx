import { useFocusEffect } from 'expo-router';
import * as Sharing from 'expo-sharing';
import React, { useCallback, useState } from 'react';
import {
    Alert,
    FlatList,
    Image,
    Share,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { DiaryEntry } from '../types';
import { getEntries } from '../utils/storage';

export default function AlbumScreen() {
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isSelecting, setIsSelecting] = useState(false);

  const loadEntries = async () => {
    const data = await getEntries();
    const sorted = data.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    setEntries(sorted);
  };

  useFocusEffect(
    useCallback(() => {
      loadEntries();
    }, [])
  );

  const toggleSelection = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const selectAll = () => {
    if (selectedIds.size === entries.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(entries.map((e) => e.id)));
    }
  };

  const cancelSelection = () => {
    setSelectedIds(new Set());
    setIsSelecting(false);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const shareAlbum = async () => {
    if (selectedIds.size === 0) {
      Alert.alert('Seleção vazia', 'Selecione pelo menos uma entrada para compartilhar');
      return;
    }

    try {
      const selectedEntries = entries.filter((e) => selectedIds.has(e.id));
      
      // Criar um texto formatado com as entradas
      let albumText = '📸 MEU DIÁRIO FOTOGRÁFICO\n\n';
      
      selectedEntries.forEach((entry, index) => {
        const photoCount = entry.photoUris?.length || 1;
        albumText += `${index + 1}. ${entry.title}\n`;
        albumText += `📅 ${formatDate(entry.createdAt)}\n`;
        if (entry.description) {
          albumText += `📝 ${entry.description}\n`;
        }
        albumText += `📷 ${photoCount} foto(s)\n`;
        albumText += '\n---\n\n';
      });

      // Compartilhar usando a API nativa
      const result = await Share.share({
        message: albumText,
        title: 'Meu Diário Fotográfico',
      });

      if (result.action === Share.sharedAction) {
        Alert.alert(
          'Compartilhado!',
          `${selectedIds.size} entrada(s) compartilhada(s) com sucesso`
        );
        cancelSelection();
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível compartilhar o álbum');
      console.error(error);
    }
  };

  const exportPhotos = async () => {
    if (selectedIds.size === 0) {
      Alert.alert('Seleção vazia', 'Selecione pelo menos uma entrada para exportar');
      return;
    }

    try {
      const selectedEntries = entries.filter((e) => selectedIds.has(e.id));
      const allPhotoUris = selectedEntries.flatMap((e) => 
        e.photoUris || [(e as any).photoUri].filter(Boolean)
      );

      if (allPhotoUris.length === 0) {
        Alert.alert('Erro', 'Nenhuma foto encontrada nas entradas selecionadas');
        return;
      }

      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        Alert.alert('Erro', 'Compartilhamento não disponível neste dispositivo');
        return;
      }

      // Função auxiliar para compartilhar uma foto
      const sharePhoto = async (uri: string) => {
        try {
          console.log('Compartilhando foto com URI:', uri);
          
          // Garantir que a URI está no formato correto
          let fileUri = uri;
          if (!uri.startsWith('file://')) {
            fileUri = `file://${uri}`;
          }
          
          await Sharing.shareAsync(fileUri, {
            mimeType: 'image/jpeg',
            dialogTitle: 'Compartilhar Foto',
            UTI: 'public.jpeg', // iOS
          });
          
          Alert.alert('Compartilhado!', 'Foto compartilhada com sucesso');
          cancelSelection();
        } catch (error) {
          console.error('Erro ao compartilhar foto:', error);
          Alert.alert('Erro', 'Não foi possível compartilhar a foto');
        }
      };

      // Perguntar se quer compartilhar uma ou todas
      if (allPhotoUris.length > 1) {
        Alert.alert(
          'Compartilhar Fotos',
          `Foram encontradas ${allPhotoUris.length} foto(s) em ${selectedIds.size} entrada(s)`,
          [
            {
              text: 'Primeira Foto',
              onPress: () => sharePhoto(allPhotoUris[0]),
            },
            {
              text: 'Cancelar',
              style: 'cancel',
            },
          ]
        );
      } else {
        await sharePhoto(allPhotoUris[0]);
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível exportar as fotos');
      console.error(error);
    }
  };

  const renderEntry = ({ item }: { item: DiaryEntry }) => {
    const isSelected = selectedIds.has(item.id);
    const photoUri = item.photoUris?.[0] || (item as any).photoUri || '';
    const photoCount = item.photoUris?.length || 1;

    return (
      <TouchableOpacity
        style={[styles.entryCard, isSelected && styles.entryCardSelected]}
        onPress={() => {
          if (isSelecting) {
            toggleSelection(item.id);
          } else {
            setIsSelecting(true);
            toggleSelection(item.id);
          }
        }}
        onLongPress={() => {
          setIsSelecting(true);
          toggleSelection(item.id);
        }}
      >
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.thumbnail} />
        ) : (
          <View style={styles.thumbnail} />
        )}
        
        {isSelecting && (
          <View style={styles.selectionOverlay}>
            <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
              {isSelected && <Text style={styles.checkmark}>✓</Text>}
            </View>
          </View>
        )}

        <View style={styles.entryInfo}>
          <Text style={styles.entryTitle} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={styles.entryDate}>{formatDate(item.createdAt)}</Text>
          <Text style={styles.photoCount}>📷 {photoCount} foto(s)</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>📚 Álbum Digital</Text>
        {isSelecting && (
          <TouchableOpacity onPress={cancelSelection}>
            <Text style={styles.cancelButton}>Cancelar</Text>
          </TouchableOpacity>
        )}
      </View>

      {isSelecting && (
        <View style={styles.selectionBar}>
          <TouchableOpacity onPress={selectAll} style={styles.selectionButton}>
            <Text style={styles.selectionButtonText}>
              {selectedIds.size === entries.length ? '❌ Desmarcar Todos' : '✅ Selecionar Todos'}
            </Text>
          </TouchableOpacity>
          <Text style={styles.selectionCount}>
            {selectedIds.size} de {entries.length} selecionado(s)
          </Text>
        </View>
      )}

      {entries.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>📚</Text>
          <Text style={styles.emptyTitle}>Álbum vazio</Text>
          <Text style={styles.emptySubtitle}>
            Crie entradas no diário para montar seu álbum digital
          </Text>
        </View>
      ) : (
        <FlatList
          data={entries}
          renderItem={renderEntry}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={styles.grid}
        />
      )}

      {isSelecting && selectedIds.size > 0 && (
        <View style={styles.actionBar}>
          <TouchableOpacity style={styles.actionButton} onPress={shareAlbum}>
            <Text style={styles.actionButtonText}>📤 Compartilhar Texto</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.actionButtonSecondary]}
            onPress={exportPhotos}
          >
            <Text style={styles.actionButtonText}>🖼️ Exportar Fotos</Text>
          </TouchableOpacity>
        </View>
      )}

      {!isSelecting && (
        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            💡 Toque longo em uma entrada para começar a selecionar
          </Text>
        </View>
      )}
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
  cancelButton: {
    color: '#FF3B30',
    fontSize: 16,
    fontWeight: '600',
  },
  selectionBar: {
    backgroundColor: '#007AFF',
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  selectionButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 6,
  },
  selectionButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  selectionCount: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
  grid: {
    padding: 10,
    paddingBottom: 80,
  },
  entryCard: {
    flex: 1,
    margin: 5,
    backgroundColor: 'white',
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    maxWidth: '48%',
  },
  entryCardSelected: {
    borderWidth: 3,
    borderColor: '#007AFF',
  },
  thumbnail: {
    width: '100%',
    height: 150,
    backgroundColor: '#e0e0e0',
  },
  selectionOverlay: {
    position: 'absolute',
    top: 10,
    right: 10,
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderWidth: 2,
    borderColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxSelected: {
    backgroundColor: '#007AFF',
  },
  checkmark: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  entryInfo: {
    padding: 12,
  },
  entryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  entryDate: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  photoCount: {
    fontSize: 12,
    color: '#999',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyIcon: {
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
  actionBar: {
    flexDirection: 'row',
    padding: 15,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    gap: 10,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  actionButtonSecondary: {
    backgroundColor: '#34C759',
  },
  actionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  infoBox: {
    backgroundColor: '#FFF3CD',
    padding: 15,
    margin: 15,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#FFC107',
  },
  infoText: {
    color: '#856404',
    fontSize: 14,
    textAlign: 'center',
  },
});
