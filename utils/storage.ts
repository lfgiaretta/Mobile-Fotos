import AsyncStorage from '@react-native-async-storage/async-storage';
import { File, Paths } from 'expo-file-system';
import { DiaryEntry } from '../types';

const ENTRIES_KEY = '@diary_entries';

export const saveEntry = async (entry: DiaryEntry): Promise<void> => {
  try {
    const entries = await getEntries();
    entries.push(entry);
    await AsyncStorage.setItem(ENTRIES_KEY, JSON.stringify(entries));
  } catch (error) {
    console.error('Erro ao salvar entrada:', error);
    throw error;
  }
};

export const getEntries = async (): Promise<DiaryEntry[]> => {
  try {
    const data = await AsyncStorage.getItem(ENTRIES_KEY);
    if (!data) return [];
    
    const entries = JSON.parse(data);
    
    // Migrar entradas antigas de photoUri para photoUris
    let needsMigration = false;
    const migratedEntries = entries.map((entry: any) => {
      if (entry.photoUri && !entry.photoUris) {
        needsMigration = true;
        return {
          ...entry,
          photoUris: [entry.photoUri],
          photoUri: undefined, // Remover propriedade antiga
        };
      }
      return entry;
    });
    
    // Salvar entradas migradas
    if (needsMigration) {
      await AsyncStorage.setItem(ENTRIES_KEY, JSON.stringify(migratedEntries));
    }
    
    return migratedEntries;
  } catch (error) {
    console.error('Erro ao obter entradas:', error);
    return [];
  }
};

export const updateEntry = async (updatedEntry: DiaryEntry): Promise<void> => {
  try {
    const entries = await getEntries();
    const index = entries.findIndex(e => e.id === updatedEntry.id);
    if (index !== -1) {
      entries[index] = updatedEntry;
      await AsyncStorage.setItem(ENTRIES_KEY, JSON.stringify(entries));
    }
  } catch (error) {
    console.error('Erro ao atualizar entrada:', error);
    throw error;
  }
};

export const deleteEntry = async (id: string): Promise<void> => {
  try {
    const entries = await getEntries();
    const entry = entries.find(e => e.id === id);
    
    // Remover todas as fotos do sistema de arquivos
    if (entry?.photoUris && entry.photoUris.length > 0) {
      for (const photoUri of entry.photoUris) {
        try {
          const file = new File(photoUri);
          await file.delete();
        } catch (error) {
          console.error('Erro ao deletar foto:', error);
        }
      }
    }
    
    // Remover entrada do AsyncStorage
    const updatedEntries = entries.filter(e => e.id !== id);
    await AsyncStorage.setItem(ENTRIES_KEY, JSON.stringify(updatedEntries));
  } catch (error) {
    console.error('Erro ao deletar entrada:', error);
    throw error;
  }
};

export const savePhoto = async (sourceUri: string): Promise<string> => {
  try {
    const fileName = `photo_${Date.now()}.jpg`;
    const destFile = new File(Paths.document, fileName);
    
    // Copiar arquivo
    const sourceFile = new File(sourceUri);
    await sourceFile.copy(destFile);
    
    return destFile.uri;
  } catch (error) {
    console.error('Erro ao salvar foto:', error);
    throw error;
  }
};

export const savePhotos = async (sourceUris: string[]): Promise<string[]> => {
  try {
    const savedUris: string[] = [];
    for (const sourceUri of sourceUris) {
      const savedUri = await savePhoto(sourceUri);
      savedUris.push(savedUri);
    }
    return savedUris;
  } catch (error) {
    console.error('Erro ao salvar fotos:', error);
    throw error;
  }
};

export const deletePhoto = async (photoUri: string): Promise<void> => {
  try {
    const file = new File(photoUri);
    await file.delete();
  } catch (error) {
    console.error('Erro ao deletar foto:', error);
    throw error;
  }
};
