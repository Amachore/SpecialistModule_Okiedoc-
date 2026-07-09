import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import SectionCard from './SectionCard';

function Detail({ label, value }) {
  return (
    <View style={styles.detail}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

function formatAgeLabel(age) {
  const text = String(age).trim();
  if (age === undefined || age === null || text === '' || text.toLowerCase() === 'null' || text.toLowerCase() === 'undefined') {
    return 'N/A';
  }
  return `${text} years`;
}

export default function PatientInfoCard({ patient = {} }) {
  const allergies = Array.isArray(patient.allergies) ? patient.allergies.filter(Boolean) : [];
  const medicalHistory = Array.isArray(patient.medicalHistory) ? patient.medicalHistory.filter(Boolean) : [];
  return (
    <SectionCard title="Patient Information">
      <View style={styles.detailGrid}>
       <Detail label="Queue Number" value={patient.queueNumber || 'N/A'} />
       <Detail label="Consultation Type" value={patient.consultationType || 'Not specified'} />
       <Detail label="Age" value={formatAgeLabel(patient.age)} />
       <Detail label="Gender" value={patient.gender || 'Not specified'} />
       <Detail label="Blood Type" value={patient.bloodType || 'Not specified'} />
       <Detail label="Contact" value={patient.contact || 'Not specified'} />
      </View>

      <View style={styles.divider} />

      <Text style={styles.groupTitle}>Allergies</Text>
      <View style={styles.chips}>
       {allergies.length ? (
         allergies.map((allergy) => (
           <View key={allergy} style={styles.allergyChip}>
             <Text style={styles.allergyText}>{allergy}</Text>
           </View>
         ))
       ) : (
         <Text style={styles.emptyText}>No recorded allergies</Text>
       )}
      </View>

      <Text style={[styles.groupTitle, styles.historyTitle]}>Medical History</Text>
      {medicalHistory.length ? (
       medicalHistory.map((item) => (
         <Text key={item} style={styles.historyItem}>
           {item}
         </Text>
       ))
      ) : (
       <Text style={styles.emptyText}>Not specified</Text>
      )}
    </SectionCard>
  );
}

const styles = StyleSheet.create({
  detailGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 18,
  },
  detail: {
    width: '50%',
    paddingRight: 10,
  },
  label: {
    color: '#64748b',
    fontSize: 11,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  value: {
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '800',
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: '#e6edf5',
    marginVertical: 18,
  },
  groupTitle: {
    color: '#334155',
    fontSize: 13,
    fontWeight: '900',
    marginBottom: 9,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  allergyChip: {
    backgroundColor: '#fff1f2',
    borderWidth: 1,
    borderColor: '#fecdd3',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  allergyText: {
    color: '#dc2626',
    fontSize: 12,
    fontWeight: '900',
  },
  emptyText: {
    color: '#64748b',
    fontSize: 12,
    fontStyle: 'italic',
  },
  historyTitle: {
    marginTop: 18,
  },
  historyItem: {
    color: '#0f172a',
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 5,
  },
});
