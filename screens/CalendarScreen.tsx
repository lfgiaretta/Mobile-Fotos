import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Calendar, DateData } from 'react-native-calendars';
import { DiaryEntry } from '../types';
import { getEntries } from '../utils/storage';

export default function CalendarScreen() {
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [markedDates, setMarkedDates] = useState<{ [key: string]: any }>({});
  const router = useRouter();

  const loadEntries = async () => {
    const data = await getEntries();
    setEntries(data);

    // Criar marcações para datas com entradas
    const marks: { [key: string]: any } = {};
    data.forEach((entry) => {
      const date = entry.createdAt.split('T')[0]; // Pega apenas YYYY-MM-DD
      marks[date] = {
        marked: true,
        dotColor: '#007AFF',
      };
    });
    setMarkedDates(marks);
  };

  useFocusEffect(
    useCallback(() => {
      loadEntries();
    }, [])
  );

  const handleDayPress = (day: DateData) => {
    const dateString = day.dateString;
    setSelectedDate(dateString);

    // Atualizar marcações para destacar o dia selecionado
    const newMarks = { ...markedDates };
    Object.keys(newMarks).forEach((key) => {
      newMarks[key] = {
        ...newMarks[key],
        selected: key === dateString,
        selectedColor: '#007AFF',
      };
    });

    // Se a data não tem entradas, ainda assim marcar como selecionada
    if (!newMarks[dateString]) {
      newMarks[dateString] = {
        selected: true,
        selectedColor: '#007AFF',
      };
    }

    setMarkedDates(newMarks);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  };

  // Filtrar entradas para a data selecionada
  const entriesForSelectedDate = entries.filter((entry) => {
    const entryDate = entry.createdAt.split('T')[0];
    return entryDate === selectedDate;
  });

  const renderEntry = ({ item }: { item: DiaryEntry }) => {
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
          <Text style={styles.entryTime}>
            {new Date(item.createdAt).toLocaleTimeString('pt-BR', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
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
        <Text style={styles.title}>📅 Calendário</Text>
      </View>

      <Calendar
        onDayPress={handleDayPress}
        markedDates={markedDates}
        theme={{
          backgroundColor: '#ffffff',
          calendarBackground: '#ffffff',
          textSectionTitleColor: '#666',
          selectedDayBackgroundColor: '#007AFF',
          selectedDayTextColor: '#ffffff',
          todayTextColor: '#007AFF',
          dayTextColor: '#2d4150',
          textDisabledColor: '#d9e1e8',
          dotColor: '#007AFF',
          selectedDotColor: '#ffffff',
          arrowColor: '#007AFF',
          monthTextColor: '#333',
          indicatorColor: '#007AFF',
          textDayFontFamily: 'System',
          textMonthFontFamily: 'System',
          textDayHeaderFontFamily: 'System',
          textDayFontWeight: '400',
          textMonthFontWeight: 'bold',
          textDayHeaderFontWeight: '600',
          textDayFontSize: 16,
          textMonthFontSize: 18,
          textDayHeaderFontSize: 14,
        }}
        style={styles.calendar}
      />

      <View style={styles.entriesSection}>
        {selectedDate ? (
          <>
            <Text style={styles.dateHeader}>
              {formatDate(selectedDate)}
            </Text>
            {entriesForSelectedDate.length > 0 ? (
              <FlatList
                data={entriesForSelectedDate}
                renderItem={renderEntry}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContainer}
              />
            ) : (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyIcon}>📝</Text>
                <Text style={styles.emptyText}>Nenhuma entrada neste dia</Text>
              </View>
            )}
          </>
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>👆</Text>
            <Text style={styles.emptyText}>Selecione uma data no calendário</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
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
  calendar: {
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    paddingBottom: 10,
  },
  entriesSection: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  dateHeader: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    padding: 15,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  listContainer: {
    padding: 10,
    paddingBottom: 80,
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
  entryTime: {
    fontSize: 14,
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
    padding: 40,
  },
  emptyIcon: {
    fontSize: 60,
    marginBottom: 15,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
});
