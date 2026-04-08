import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';

const SlotButton = ({ label, disabled, selected, onPress }) => {
  return (
    <TouchableOpacity
      style={[
        styles.slot,
        selected && styles.slotSelected,
        disabled && styles.slotDisabled,
      ]}
      onPress={onPress}
      disabled={disabled}
    >
      <Text
        style={[
          styles.slotText,
          (selected || disabled) && styles.slotTextMuted,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  slot: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    margin: 4,
    backgroundColor: '#ffffff',
  },
  slotSelected: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  slotDisabled: {
    backgroundColor: '#F3F4F6',
    borderColor: '#E5E7EB',
  },
  slotText: {
    fontSize: 13,
    color: '#111827',
  },
  slotTextMuted: {
    color: '#6B7280',
  },
});

export default SlotButton;

