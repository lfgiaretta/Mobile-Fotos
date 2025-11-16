import { CameraType, CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
    Alert,
    Image,
    Keyboard,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from 'react-native';
import { DiaryEntry } from '../types';
import { deletePhoto, getEntries, savePhotos, updateEntry } from '../utils/storage';

const MAX_PHOTOS = 5;

export default function EditEntryScreen() {
  const { id } = useLocalSearchParams();
  const [entry, setEntry] = useState<DiaryEntry | null>(null);
  const [photoUris, setPhotoUris] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [showCamera, setShowCamera] = useState(false);
  const [facing, setFacing] = useState<CameraType>('back');
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const router = useRouter();
  const [photosChanged, setPhotosChanged] = useState(false);
  const [originalPhotoUris, setOriginalPhotoUris] = useState<string[]>([]);

  useEffect(() => {
    const loadEntry = async () => {
      const entries = await getEntries();
      const found = entries.find(e => e.id === id);
      if (found) {
        setEntry(found);
        setPhotoUris(found.photoUris);
        setOriginalPhotoUris(found.photoUris);
        setTitle(found.title);
        setDescription(found.description);
      } else {
        Alert.alert('Erro', 'Entrada não encontrada');
        router.back();
      }
    };
    loadEntry();
  }, [id, router]);

  if (!permission) {
    return <View />;
  }

  if (!permission.granted && showCamera) {
    return (
      <View style={styles.container}>
        <Text style={styles.permissionText}>Precisamos da sua permissão para usar a câmera</Text>
        <TouchableOpacity style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Conceder permissão</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const takePicture = async () => {
    if (cameraRef.current) {
      try {
        const photo = await cameraRef.current.takePictureAsync();
        if (photo && photoUris.length < MAX_PHOTOS) {
          setPhotoUris(prev => [...prev, photo.uri]);
          setPhotosChanged(true);
          setShowCamera(false);
        } else if (photoUris.length >= MAX_PHOTOS) {
          Alert.alert('Limite atingido', `Você pode adicionar no máximo ${MAX_PHOTOS} fotos`);
          setShowCamera(false);
        }
      } catch {
        Alert.alert('Erro', 'Não foi possível tirar a foto');
      }
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permissão negada', 'Precisamos de acesso à galeria');
      return;
    }

    const remainingSlots = MAX_PHOTOS - photoUris.length;
    if (remainingSlots <= 0) {
      Alert.alert('Limite atingido', `Você pode ter no máximo ${MAX_PHOTOS} fotos`);
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      const newPhotos = result.assets.slice(0, remainingSlots).map(asset => asset.uri);
      setPhotoUris(prev => [...prev, ...newPhotos]);
      setPhotosChanged(true);
    }
  };

  const removePhoto = (index: number) => {
    setPhotoUris(prev => prev.filter((_, i) => i !== index));
    setPhotosChanged(true);
  };

  const handleSave = async () => {
    if (photoUris.length === 0) {
      Alert.alert('Erro', 'A entrada precisa de pelo menos uma foto');
      return;
    }

    if (!title.trim()) {
      Alert.alert('Erro', 'Digite um título');
      return;
    }

    if (!entry) return;

    try {
      let finalPhotoUris = photoUris;

      // Se as fotos foram alteradas
      if (photosChanged) {
        // Salvar novas fotos (apenas as que não são das originais)
        const newPhotos = photoUris.filter(uri => !originalPhotoUris.includes(uri));
        const savedNewPhotos = await savePhotos(newPhotos);
        
        // Combinar fotos antigas mantidas com as novas salvas
        const keptOriginalPhotos = photoUris.filter(uri => originalPhotoUris.includes(uri));
        finalPhotoUris = [...keptOriginalPhotos, ...savedNewPhotos];

        // Deletar fotos removidas
        const removedPhotos = originalPhotoUris.filter(uri => !photoUris.includes(uri));
        for (const uri of removedPhotos) {
          try {
            await deletePhoto(uri);
          } catch {
            // Ignorar erro se não conseguir deletar
          }
        }
      }

      // Atualizar entrada
      const updatedEntry: DiaryEntry = {
        ...entry,
        title: title.trim(),
        description: description.trim(),
        photoUris: finalPhotoUris,
      };

      await updateEntry(updatedEntry);
      Alert.alert('Sucesso', 'Entrada atualizada com sucesso!');
      router.back();
    } catch {
      Alert.alert('Erro', 'Não foi possível atualizar a entrada');
    }
  };

  const toggleCameraFacing = () => {
    setFacing(current => (current === 'back' ? 'front' : 'back'));
  };

  if (!entry) {
    return (
      <View style={styles.container}>
        <Text>Carregando...</Text>
      </View>
    );
  }

  if (showCamera) {
    return (
      <View style={styles.cameraContainer}>
        <CameraView style={styles.camera} facing={facing} ref={cameraRef}>
          <View style={styles.cameraControls}>
            <TouchableOpacity style={styles.closeButton} onPress={() => setShowCamera(false)}>
              <Text style={styles.cameraButtonText}>✕</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.flipButton} onPress={toggleCameraFacing}>
              <Text style={styles.cameraButtonText}>🔄</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.captureContainer}>
            <TouchableOpacity style={styles.captureButton} onPress={takePicture}>
              <View style={styles.captureButtonInner} />
            </TouchableOpacity>
          </View>
        </CameraView>
      </View>
    );
  }

  return (
    <ScrollView 
      style={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()}>
              <Text style={styles.cancelButton}>Cancelar</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Editar Entrada</Text>
            <TouchableOpacity onPress={handleSave}>
              <Text style={styles.saveButton}>Salvar</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.content}>
        {photoUris.length > 0 ? (
          <View style={styles.photoContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.photoScroll}>
              {photoUris.map((uri, index) => (
                <View key={index} style={styles.photoItem}>
                  <Image source={{ uri }} style={styles.photo} />
                  <TouchableOpacity
                    style={styles.removePhotoButton}
                    onPress={() => removePhoto(index)}
                  >
                    <Text style={styles.removePhotoText}>✕</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
            <Text style={styles.photoCount}>{photoUris.length} de {MAX_PHOTOS} fotos</Text>
            {photoUris.length < MAX_PHOTOS && (
              <View style={styles.photoActions}>
                <TouchableOpacity
                  style={[styles.photoButton, styles.photoButtonSecondary]}
                  onPress={() => setShowCamera(true)}
                >
                  <Text style={styles.photoButtonText}>📷 Adicionar foto</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.photoButton, styles.photoButtonSecondary]}
                  onPress={pickImage}
                >
                  <Text style={styles.photoButtonText}>🖼️ Galeria</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        ) : (
          <View style={styles.noPhotoContainer}>
            <Text style={styles.noPhotoIcon}>📸</Text>
            <Text style={styles.noPhotoText}>Adicione fotos</Text>
            <Text style={styles.noPhotoSubtext}>Você pode adicionar até {MAX_PHOTOS} fotos</Text>
            <View style={styles.photoActions}>
              <TouchableOpacity
                style={styles.photoButton}
                onPress={() => setShowCamera(true)}
              >
                <Text style={styles.photoButtonText}>📷 Tirar foto</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.photoButton}
                onPress={pickImage}
              >
                <Text style={styles.photoButtonText}>🖼️ Escolher da galeria</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <View style={styles.form}>
          <Text style={styles.label}>Título</Text>
          <TextInput
            style={styles.input}
            placeholder="Digite um título"
            placeholderTextColor="#999"
            value={title}
            onChangeText={setTitle}
            maxLength={100}
          />

          <Text style={styles.label}>Descrição</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="O que aconteceu neste dia?"
            placeholderTextColor="#999"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            maxLength={500}
          />
        </View>
          </View>
        </View>
      </TouchableWithoutFeedback>
    </ScrollView>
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
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  cancelButton: {
    color: '#666',
    fontSize: 17,
    fontWeight: '500',
  },
  saveButton: {
    color: '#007AFF',
    fontSize: 17,
    fontWeight: '600',
  },
  content: {
    padding: 20,
  },
  photoContainer: {
    marginBottom: 20,
  },
  photo: {
    width: 250,
    height: 300,
    borderRadius: 12,
    backgroundColor: '#e0e0e0',
  },
  photoActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 15,
  },
  photoButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    minWidth: 150,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  photoButtonSecondary: {
    backgroundColor: '#34C759',
  },
  photoButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  form: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    borderWidth: 2,
    borderColor: '#007AFF',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    marginBottom: 20,
    backgroundColor: 'white',
    color: '#333',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  cameraContainer: {
    flex: 1,
  },
  camera: {
    flex: 1,
  },
  cameraControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    paddingTop: 60,
  },
  closeButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  flipButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraButtonText: {
    color: 'white',
    fontSize: 24,
  },
  captureContainer: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 5,
    borderColor: 'white',
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'white',
  },
  permissionText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginHorizontal: 20,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  photoScroll: {
    marginBottom: 10,
  },
  photoItem: {
    marginRight: 15,
    position: 'relative',
  },
  removePhotoButton: {
    position: 'absolute',
    top: 5,
    right: 5,
    backgroundColor: 'rgba(255, 59, 48, 0.9)',
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 4,
  },
  removePhotoText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  photoCount: {
    textAlign: 'center',
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
    fontWeight: '500',
  },
  noPhotoContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 40,
    alignItems: 'center',
    marginBottom: 20,
  },
  noPhotoIcon: {
    fontSize: 60,
    marginBottom: 10,
  },
  noPhotoText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 20,
  },
  noPhotoSubtext: {
    fontSize: 14,
    color: '#999',
    marginBottom: 20,
  },
});
