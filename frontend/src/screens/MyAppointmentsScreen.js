import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { cancelAppointment, loadAppointments } from '../utils/storage';
import { apiRequest } from '../utils/api';

const MyAppointmentsScreen = () => {
  const { user, mode } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    setLoading(true);
    try {
      if (mode === 'api') {
        const appts = await apiRequest('/api/appointments', { auth: true });
        setAppointments(
          appts.map((a) => ({
            id: a.id,
            date: a.date,
            timeSlot: a.timeSlot,
            providerName: a.provider?.name || 'Provider',
            category: a.provider?.category || '',
            image: a.provider?.image || 'https://picsum.photos/200',
            createdAt: a.createdAt
          }))
        );
      } else {
        const appts = await loadAppointments(user.id);
        appts.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        setAppointments(appts);
      }
    } catch (e) {
      const appts = await loadAppointments(user.id);
      appts.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      setAppointments(appts);
    }
    setLoading(false);
  };

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
  );

  const onCancel = (appointmentId) => {
    Alert.alert('Cancel appointment?', 'This action cannot be undone.', [
      { text: 'No' },
      {
        text: 'Yes, cancel',
        style: 'destructive',
        onPress: async () => {
          if (mode === 'api') {
            await apiRequest(`/api/appointments/${appointmentId}`, {
              method: 'DELETE',
              auth: true
            });
            await refresh();
          } else {
            const updated = await cancelAppointment(user.id, appointmentId);
            setAppointments(updated);
          }
        },
      },
    ]);
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Image source={{ uri: item.image }} style={styles.image} />
      <View style={styles.info}>
        <Text style={styles.name}>{item.providerName}</Text>
        <Text style={styles.meta}>
          {item.category} • {item.date} • {item.timeSlot}
        </Text>
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => onCancel(item.id)}
        >
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Appointments</Text>
        <Text style={styles.subtitle}>
          {loading ? 'Loading...' : `${appointments.length} booked`}
        </Text>
      </View>

      <FlatList
        data={appointments}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={renderItem}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No appointments yet</Text>
            <Text style={styles.emptySub}>
              Book a provider from Home to see it here.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
  title: { fontSize: 20, fontWeight: '700', color: '#111827' },
  subtitle: { marginTop: 4, fontSize: 12, color: '#6B7280' },
  list: { paddingHorizontal: 20, paddingBottom: 24 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    marginTop: 12,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  image: { width: 110, height: 110 },
  info: { flex: 1, padding: 12, justifyContent: 'space-between' },
  name: { fontSize: 15, fontWeight: '700', color: '#111827' },
  meta: { marginTop: 6, fontSize: 12, color: '#6B7280' },
  cancelButton: {
    marginTop: 10,
    alignSelf: 'flex-start',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: '#FEF2F2',
  },
  cancelText: { color: '#DC2626', fontWeight: '700', fontSize: 12 },
  empty: { padding: 24, alignItems: 'center' },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: '#111827' },
  emptySub: { marginTop: 6, fontSize: 12, color: '#6B7280', textAlign: 'center' },
});

export default MyAppointmentsScreen;

