import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import React, { useEffect, useRef, useState } from 'react';
import {
    Alert,
    Dimensions,
    FlatList,
    Image,
    ScrollView,
    Share,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    ViewToken,
} from 'react-native';
import { DiaryEntry } from '../types';
import { deleteEntry, getEntries } from '../utils/storage';

export default function ViewEntryScreen() {
  const { id } = useLocalSearchParams();
  const [entry, setEntry] = useState<DiaryEntry | null>(null);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const router = useRouter();
  const flatListRef = useRef<FlatList>(null);
  const { width } = Dimensions.get('window');

  useEffect(() => {
    const loadEntry = async () => {
      const entries = await getEntries();
      const found = entries.find(e => e.id === id);
      if (found) {
        setEntry(found);
      } else {
        Alert.alert('Erro', 'Entrada não encontrada');
        router.back();
      }
    };
    loadEntry();
  }, [id, router]);

  const handleDelete = () => {
    Alert.alert(
      'Excluir entrada',
      'Tem certeza que deseja excluir esta entrada? Esta ação não pode ser desfeita.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteEntry(id as string);
              Alert.alert('Sucesso', 'Entrada excluída');
              router.back();
            } catch {
              Alert.alert('Erro', 'Não foi possível excluir a entrada');
            }
          },
        },
      ]
    );
  };

  const handleShare = async () => {
    if (!entry) return;

    try {
      const photoUris = entry.photoUris || [(entry as any).photoUri].filter(Boolean);
      
      // Criar texto formatado
      let shareText = `📸 ${entry.title}\n\n`;
      shareText += `📅 ${formatDate(entry.createdAt)}\n\n`;
      if (entry.description) {
        shareText += `📝 ${entry.description}\n\n`;
      }
      shareText += `📷 ${photoUris.length} foto(s)`;

      // Compartilhar usando a API nativa
      const result = await Share.share({
        message: shareText,
        title: entry.title,
      });

      if (result.action === Share.sharedAction) {
        // Compartilhado com sucesso
        if (result.activityType) {
          // iOS - compartilhado com um app específico
        } else {
          // Android - compartilhado
        }
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível compartilhar a entrada');
      console.error(error);
    }
  };

  const handleSharePhotos = async () => {
    if (!entry) return;

    try {
      const photoUris = entry.photoUris || [(entry as any).photoUri].filter(Boolean);

      if (photoUris.length === 0) {
        Alert.alert('Erro', 'Não há fotos para compartilhar');
        return;
      }

      // Verificar se o compartilhamento está disponível
      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        Alert.alert('Erro', 'Compartilhamento de arquivos não disponível neste dispositivo');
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
        } catch (error) {
          console.error('Erro ao compartilhar foto:', error);
          Alert.alert('Erro', 'Não foi possível compartilhar a foto');
        }
      };

      // Se houver múltiplas fotos, perguntar qual compartilhar
      if (photoUris.length > 1) {
        Alert.alert(
          'Compartilhar Foto',
          'Escolha qual foto deseja compartilhar:',
          [
            {
              text: 'Foto Atual',
              onPress: () => sharePhoto(photoUris[currentPhotoIndex]),
            },
            {
              text: 'Primeira Foto',
              onPress: () => sharePhoto(photoUris[0]),
            },
            {
              text: 'Cancelar',
              style: 'cancel',
            },
          ]
        );
      } else {
        // Apenas uma foto, compartilhar diretamente
        await sharePhoto(photoUris[0]);
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível compartilhar as fotos');
      console.error(error);
    }
  };

  const handleShareMenu = () => {
    Alert.alert(
      'Compartilhar',
      'Escolha o que deseja compartilhar:',
      [
        {
          text: '📸 Foto',
          onPress: handleSharePhotos,
        },
        {
          text: '📝 Texto',
          onPress: handleShare,
        },
        {
          text: 'Cancelar',
          style: 'cancel',
        },
      ]
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (!entry) {
    return (
      <View style={styles.container}>
        <Text>Carregando...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backButton}>← Voltar</Text>
        </TouchableOpacity>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={handleShareMenu}>
            <Text style={styles.shareButton}>📤 Compartilhar</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push(`/edit/${entry.id}`)}>
            <Text style={styles.editButton}>Editar</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleDelete}>
            <Text style={styles.deleteButton}>Excluir</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content}>
        {/* Galeria de fotos */}
        <View style={styles.photoGallery}>
          <FlatList
            ref={flatListRef}
            data={entry.photoUris || [(entry as any).photoUri].filter(Boolean)}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onViewableItemsChanged={({ viewableItems }: { viewableItems: ViewToken[] }) => {
              if (viewableItems.length > 0 && viewableItems[0].index !== null) {
                setCurrentPhotoIndex(viewableItems[0].index);
              }
            }}
            viewabilityConfig={{ itemVisiblePercentThreshold: 50 }}
            renderItem={({ item }) => (
              <Image source={{ uri: item }} style={[styles.photo, { width }]} />
            )}
            keyExtractor={(item, index) => `${item}-${index}`}
          />
          {entry.photoUris && entry.photoUris.length > 1 && (
            <View style={styles.pagination}>
              {entry.photoUris.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.paginationDot,
                    index === currentPhotoIndex && styles.paginationDotActive,
                  ]}
                />
              ))}
            </View>
          )}
        </View>

        <View style={styles.detailsContainer}>
          <Text style={styles.date}>{formatDate(entry.createdAt)}</Text>
          <Text style={styles.title}>{entry.title}</Text>
          {entry.description ? (
            <Text style={styles.description}>{entry.description}</Text>
          ) : (
            <Text style={styles.noDescription}>Sem descrição</Text>
          )}
        </View>
      </ScrollView>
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
  backButton: {
    color: '#007AFF',
    fontSize: 17,
    fontWeight: '500',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 20,
  },
  shareButton: {
    color: '#34C759',
    fontSize: 17,
    fontWeight: '600',
  },
  editButton: {
    color: '#007AFF',
    fontSize: 17,
    fontWeight: '600',
  },
  deleteButton: {
    color: '#FF3B30',
    fontSize: 17,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  photoGallery: {
    position: 'relative',
  },
  photo: {
    height: 400,
    backgroundColor: '#e0e0e0',
  },
  pagination: {
    position: 'absolute',
    bottom: 20,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  paginationDotActive: {
    backgroundColor: 'white',
    width: 24,
  },
  detailsContainer: {
    padding: 20,
    backgroundColor: 'white',
    marginTop: 10,
  },
  date: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  description: {
    fontSize: 16,
    color: '#555',
    lineHeight: 24,
  },
  noDescription: {
    fontSize: 16,
    color: '#999',
    fontStyle: 'italic',
  },
});
