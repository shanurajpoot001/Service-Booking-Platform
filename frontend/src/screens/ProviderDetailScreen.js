import React from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const ProviderDetailScreen = ({ route, navigation }) => {
  const { provider } = route.params;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Image source={{ uri: provider.image }} style={styles.image} />

      <View style={styles.card}>
        <Text style={styles.name}>{provider.name}</Text>
        <Text style={styles.category}>{provider.category}</Text>
        <Text style={styles.location}>{provider.location}</Text>
        <Text style={styles.desc}>{provider.description}</Text>

        <View style={styles.slotPreview}>
          <Text style={styles.slotPreviewTitle}>Available time slots</Text>
          <View style={styles.slotWrap}>
            {provider.timeSlots.map((slot) => (
              <View key={slot} style={styles.slotPill}>
                <Text style={styles.slotPillText}>{slot}</Text>
              </View>
            ))}
          </View>
        </View>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => navigation.navigate('Booking', { provider })}
        >
          <Text style={styles.primaryButtonText}>Book Appointment</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  content: { paddingBottom: 24 },
  image: { width: '100%', height: 240 },
  card: {
    marginTop: -18,
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    padding: 18,
  },
  name: { fontSize: 20, fontWeight: '700', color: '#111827' },
  category: { marginTop: 6, fontSize: 13, color: '#2563EB', fontWeight: '600' },
  location: { marginTop: 6, fontSize: 12, color: '#6B7280' },
  desc: { marginTop: 12, fontSize: 14, color: '#374151', lineHeight: 20 },
  slotPreview: {
    marginTop: 14,
    backgroundColor: '#F9FAFB',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  slotPreviewTitle: { fontSize: 13, fontWeight: '700', color: '#111827' },
  slotWrap: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
  slotPill: {
    borderRadius: 999,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 8,
    marginBottom: 8,
  },
  slotPillText: { fontSize: 12, color: '#111827', fontWeight: '600' },
  primaryButton: {
    marginTop: 18,
    backgroundColor: '#2563EB',
    paddingVertical: 12,
    borderRadius: 999,
    alignItems: 'center',
  },
  primaryButtonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});

export default ProviderDetailScreen;

