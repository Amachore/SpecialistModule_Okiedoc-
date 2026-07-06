import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import StatusBadge from './StatusBadge';

function getSpecialtyLabel(doctor = {}) {
  const specialtyMap = {
    Cardiologist: 'Cardiology',
    Neurologist: 'Neurology',
    Dermatologist: 'Dermatology',
    Pediatrician: 'Pediatrics',
  };
  const source = String(doctor.specialty || doctor.role || '')
    .replace(/^Specialist\s*-\s*/i, '')
    .trim();
  const normalizedSpecialty = specialtyMap[source] || source || 'General Medicine';

  return `Specialist - ${normalizedSpecialty}`;
}

export default function Header({ doctor, eyebrow = 'Healthcare Queue System' }) {
  return (
    <View style={styles.header}>
      <View style={styles.brandRow}>
        <View style={styles.mark}>
          <MaterialCommunityIcons name="medical-bag" size={22} style={styles.markIcon} />
        </View>
        <View style={styles.brandCopy}>
          <Text style={styles.brandName}>OKIEDOC+</Text>
          <Text style={styles.eyebrow}>{eyebrow}</Text>
        </View>
      </View>

      <View style={styles.doctorRow}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{doctor.initials}</Text>
        </View>
        <View style={styles.doctorInfo}>
          <Text style={styles.name}>{doctor.name}</Text>
          <Text style={styles.specialty}>{getSpecialtyLabel(doctor)}</Text>
          <Text style={styles.email}>{doctor.email}</Text>
        </View>
        <StatusBadge status={doctor.status} compact />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#e6edf5',
    boxShadow: '0 8px 24px rgba(15, 23, 42, 0.06)',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  mark: {
    height: 40,
    width: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2563eb',
    borderWidth: 1,
    borderColor: '#1d4ed8',
  },
  markIcon: {
    color: '#ffffff',
  },
  brandCopy: {
    flex: 1,
  },
  brandName: {
    color: '#1d4ed8',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0,
  },
  eyebrow: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: '800',
    marginTop: 2,
  },
  doctorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    height: 50,
    width: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
  },
  avatarText: {
    color: '#1d4ed8',
    fontSize: 18,
    fontWeight: '900',
  },
  doctorInfo: {
    flex: 1,
  },
  name: {
    color: '#0f172a',
    fontSize: 20,
    fontWeight: '900',
  },
  specialty: {
    color: '#64748b',
    fontSize: 13,
    marginTop: 3,
  },
  email: {
    color: '#475569',
    fontSize: 12,
    marginTop: 2,
  },
});
