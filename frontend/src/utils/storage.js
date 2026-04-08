import AsyncStorage from '@react-native-async-storage/async-storage';

const APPOINTMENTS_KEY = '@sbp_appointments';

export const loadAppointments = async (userId) => {
  const json = await AsyncStorage.getItem(APPOINTMENTS_KEY);
  if (!json) return [];
  const all = JSON.parse(json);
  return all[userId] || [];
};

export const saveAppointments = async (userId, appointments) => {
  const json = await AsyncStorage.getItem(APPOINTMENTS_KEY);
  const all = json ? JSON.parse(json) : {};
  all[userId] = appointments;
  await AsyncStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(all));
};

export const addAppointment = async (userId, appointment) => {
  const existing = await loadAppointments(userId);
  const duplicate = existing.find(
    (a) =>
      a.providerId === appointment.providerId &&
      a.timeSlot === appointment.timeSlot &&
      a.date === appointment.date
  );
  if (duplicate) {
    throw new Error('This time slot is already booked.');
  }
  const updated = [...existing, appointment];
  await saveAppointments(userId, updated);
  return updated;
};

export const cancelAppointment = async (userId, appointmentId) => {
  const existing = await loadAppointments(userId);
  const updated = existing.filter((a) => a.id !== appointmentId);
  await saveAppointments(userId, updated);
  return updated;
};

