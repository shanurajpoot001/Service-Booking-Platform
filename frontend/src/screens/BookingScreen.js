import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import SlotButton from '../components/SlotButton';
import { useAuth } from '../context/AuthContext';
import { addAppointment, loadAppointments } from '../utils/storage';
import { apiRequest } from '../utils/api';

const isoDate = (d) => d.toISOString().slice(0, 10);
const dateWithOffsetISO = (offsetDays) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return isoDate(d);
};

const BookingScreen = ({ route, navigation }) => {
  const { provider } = route.params;
  const { user, mode } = useAuth();

  const [selectedSlot, setSelectedSlot] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(dateWithOffsetISO(0));
  const [bookedForDate, setBookedForDate] = useState([]);

  const dateOptions = useMemo(() => {
    // Next 7 days selection
    return Array.from({ length: 7 }).map((_, idx) => {
      const iso = dateWithOffsetISO(idx);
      const dateObj = new Date(iso + 'T00:00:00.000Z');
      const label =
        idx === 0
          ? 'Today'
          : idx === 1
            ? 'Tomorrow'
            : dateObj.toLocaleDateString(undefined, { weekday: 'short' });
      return { iso, label };
    });
  }, []);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      try {
        if (mode === 'api') {
          const appts = await apiRequest('/api/appointments', { auth: true });
          const todays = appts
            .filter((a) => a.provider?.id === provider.id && a.date === selectedDate)
            .map((a) => ({ timeSlot: a.timeSlot }));
          setBookedForDate(todays);
        } else {
          const appts = await loadAppointments(user.id);
          const todays = appts.filter(
            (a) => a.providerId === provider.id && a.date === selectedDate
          );
          setBookedForDate(todays);
        }
      } catch (e) {
        const appts = await loadAppointments(user.id);
        const todays = appts.filter(
          (a) => a.providerId === provider.id && a.date === selectedDate
        );
        setBookedForDate(todays);
      }
      setLoading(false);
    };
    init();
  }, [user.id, provider.id, selectedDate, mode]);

  const bookedSlots = useMemo(() => {
    return new Set(bookedForDate.map((a) => a.timeSlot));
  }, [bookedForDate]);

  const handleConfirm = async () => {
    if (!selectedSlot) {
      Alert.alert('Select a slot', 'Please choose an available time slot.');
      return;
    }
    try {
      if (mode === 'api') {
        await apiRequest('/api/appointments', {
          method: 'POST',
          auth: true,
          body: { providerId: provider.id, date: selectedDate, timeSlot: selectedSlot }
        });
      } else {
        const appointment = {
          id: Date.now().toString(),
          providerId: provider.id,
          providerName: provider.name,
          category: provider.category,
          image: provider.image,
          date: selectedDate,
          timeSlot: selectedSlot,
          createdAt: new Date().toISOString(),
        };
        await addAppointment(user.id, appointment);
      }
      Alert.alert('Booked!', 'Your appointment has been confirmed.', [
        { text: 'OK', onPress: () => navigation.navigate('MyAppointments') },
      ]);
    } catch (e) {
      Alert.alert('Booking failed', e.message);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.headerCard}>
        <Text style={styles.title}>Choose a time</Text>
        <Text style={styles.subTitle}>
          Provider: {provider.name}
        </Text>
        <View style={styles.dateWrap}>
          {dateOptions.map((opt) => {
            const active = opt.iso === selectedDate;
            return (
              <TouchableOpacity
                key={opt.iso}
                style={[styles.dateChip, active && styles.dateChipActive]}
                onPress={() => {
                  setSelectedDate(opt.iso);
                  setSelectedSlot(null);
                }}
              >
                <Text style={[styles.dateChipText, active && styles.dateChipTextActive]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={styles.slotCard}>
        <Text style={styles.sectionTitle}>Available slots</Text>

        <View style={styles.slotWrap}>
          {provider.timeSlots.map((slot) => {
            const disabled = bookedSlots.has(slot);
            const selected = selectedSlot === slot;
            return (
              <SlotButton
                key={slot}
                label={slot}
                disabled={disabled || loading}
                selected={selected}
                onPress={() => setSelectedSlot(slot)}
              />
            );
          })}
        </View>

        <TouchableOpacity style={styles.primaryButton} onPress={handleConfirm}>
          <Text style={styles.primaryButtonText}>Confirm Booking</Text>
        </TouchableOpacity>

        <Text style={styles.hint}>
          Booked slots are disabled for selected date (duplicate prevention).
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  content: { padding: 18, paddingBottom: 24 },
  headerCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  title: { fontSize: 18, fontWeight: '700', color: '#111827' },
  subTitle: { marginTop: 6, fontSize: 12, color: '#6B7280' },
  dateWrap: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 },
  dateChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#ffffff',
    marginRight: 8,
    marginBottom: 8,
  },
  dateChipActive: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  dateChipText: { fontSize: 12, fontWeight: '700', color: '#111827' },
  dateChipTextActive: { color: '#fff' },
  slotCard: {
    marginTop: 14,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
  },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: '#111827' },
  slotWrap: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 },
  primaryButton: {
    marginTop: 18,
    backgroundColor: '#2563EB',
    paddingVertical: 12,
    borderRadius: 999,
    alignItems: 'center',
  },
  primaryButtonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  hint: { marginTop: 10, fontSize: 12, color: '#6B7280' },
});

export default BookingScreen;

