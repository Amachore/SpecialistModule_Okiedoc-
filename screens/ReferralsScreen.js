import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import ActionButton from '../components/ActionButton';
import EmptyState from '../components/EmptyState';
import Header from '../components/Header';
import SectionCard from '../components/SectionCard';
import StatusBadge from '../components/StatusBadge';

function getReferralTypeLabel(type) {
  return type === 'therapist' ? 'Therapy Referral' : 'Specialist Referral';
}

export default function ReferralsScreen({
  patients,
  patient,
  onSelectPatient,
  onUpdatePatient,
}) {
  const deleteReferral = (referral) => {
    Alert.alert(
      'Delete referral',
      `Remove the referral to ${referral.department}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            onUpdatePatient(patient.id, (currentPatient) => ({
              ...currentPatient,
              referrals: currentPatient.referrals.filter((item) => item.id !== referral.id),
              messages: [
                ...currentPatient.messages,
                {
                  id: `msg-delete-${referral.id}-${Date.now()}`,
                  type: 'system',
                  text: `Referral to ${referral.department} was deleted by the doctor.`,
                  time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                },
              ],
            }));
          },
        },
      ]
    );
  };

  return (
    <View style={styles.screen}>
      <Header doctor={doctor} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.patientSelectorRow}>
          {patients && patients.map((p) => {
            const isActive = p.id === patient.id;
            return (
              <TouchableOpacity
                key={p.id}
                activeOpacity={0.8}
                onPress={() => onSelectPatient && onSelectPatient(p.id)}
                style={[styles.patientSelectorCard, isActive && styles.patientSelectorCardActive]}
              >
                <View style={[styles.patientSelectorAvatar, isActive && styles.patientSelectorAvatarActive]}>
                  <Text style={[styles.patientSelectorAvatarText, isActive && styles.patientSelectorAvatarTextActive]}>
                    {p.initials}
                  </Text>
                </View>
                <View>
                  <Text style={[styles.patientSelectorName, isActive && styles.patientSelectorNameActive]}>{p.name}</Text>
                  <Text style={[styles.patientSelectorMeta, isActive && styles.patientSelectorMetaActive]}>{p.queueNumber}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <SectionCard title="Referral List" subtitle="Saved referrals for this patient">
          {patient.referrals.length === 0 ? (
            <EmptyState
              title="No referrals yet"
              subtitle="No referral records are available for this patient."
            />
          ) : (
            patient.referrals.map((referral) => (
              <View key={referral.id} style={styles.referralCard}>
                <View style={styles.referralHeader}>
                  <View style={styles.referralTitleGroup}>
                    <View style={styles.referralDepartmentRow}>
                      <Text style={styles.referralDepartment}>{referral.department}</Text>
                      <View
                        style={[
                          styles.urgencyBadge,
                          referral.urgency === 'Emergency'
                            ? styles.urgencyEmergency
                            : referral.urgency === 'Urgent'
                              ? styles.urgencyUrgent
                              : styles.urgencyNormal,
                        ]}
                      >
                        <Text
                          style={[
                            styles.urgencyBadgeText,
                            referral.urgency === 'Emergency' || referral.urgency === 'Urgent'
                              ? styles.urgencyBadgeTextDark
                              : styles.urgencyBadgeTextLight,
                          ]}
                        >
                          {referral.urgency}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.referralType}>{getReferralTypeLabel(referral.type)}</Text>
                  </View>
                  <StatusBadge status={referral.status} compact />
                </View>

                <Text style={styles.referralReason}>Reason: {referral.reason}</Text>
                {referral.notes ? <Text style={styles.referralNotes}>Notes: {referral.notes}</Text> : null}
                <View style={styles.referralCardActions}>
                  <ActionButton
                    title="Delete"
                    onPress={() => deleteReferral(referral)}
                    tone="danger"
                    style={styles.referralCardActionButton}
                  />
                </View>
              </View>
            ))
          )}
        </SectionCard>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f5f7fb',
  },
  content: {
    padding: 18,
    paddingBottom: 24,
  },
  patientSelectorRow: {
    gap: 12,
    marginBottom: 16,
    paddingBottom: 4,
  },
  patientSelectorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e6edf5',
    borderRadius: 16,
    padding: 12,
    paddingRight: 16,
    minWidth: 160,
    boxShadow: '0 8px 20px rgba(15, 23, 42, 0.05)',
  },
  patientSelectorCardActive: {
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff',
  },
  patientSelectorAvatar: {
    height: 38,
    width: 38,
    borderRadius: 19,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#dbeafe',
  },
  patientSelectorAvatarActive: {
    backgroundColor: '#2563eb',
    borderColor: '#1d4ed8',
  },
  patientSelectorAvatarText: {
    color: '#1d4ed8',
    fontSize: 14,
    fontWeight: '900',
  },
  patientSelectorAvatarTextActive: {
    color: '#ffffff',
  },
  patientSelectorName: {
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '900',
  },
  patientSelectorNameActive: {
    color: '#1d4ed8',
  },
  patientSelectorMeta: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  patientSelectorMetaActive: {
    color: '#3b82f6',
  },
  patientRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  patientAvatar: {
    height: 52,
    width: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2563eb',
    borderWidth: 1,
    borderColor: '#1d4ed8',
  },
  patientAvatarText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '900',
  },
  patientInfo: {
    flex: 1,
  },
  patientName: {
    color: '#0f172a',
    fontSize: 18,
    fontWeight: '900',
  },
  patientMeta: {
    color: '#64748b',
    fontSize: 13,
    marginTop: 4,
  },
  patientConcern: {
    color: '#334155',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 9,
  },
  referralActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 16,
  },
  referralActionButton: {
    flex: 1,
    minWidth: 150,
  },
  referralCard: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#e6edf5',
    backgroundColor: '#ffffff',
    padding: 14,
    marginBottom: 12,
    boxShadow: '0 8px 20px rgba(15, 23, 42, 0.05)',
  },
  referralHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 10,
  },
  referralTitleGroup: {
    flex: 1,
  },
  referralDepartmentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 4,
  },
  referralDepartment: {
    color: '#0f172a',
    fontSize: 16,
    fontWeight: '900',
  },
  urgencyBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  urgencyNormal: {
    backgroundColor: '#dbeafe',
    borderColor: '#bfdbfe',
  },
  urgencyUrgent: {
    backgroundColor: '#fed7aa',
    borderColor: '#fdba74',
  },
  urgencyEmergency: {
    backgroundColor: '#fff1f2',
    borderColor: '#fecdd3',
  },
  urgencyBadgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  urgencyBadgeTextLight: {
    color: '#1d4ed8',
  },
  urgencyBadgeTextDark: {
    color: '#c2410c',
  },
  referralType: {
    color: '#64748b',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
  },
  referralReason: {
    color: '#334155',
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 8,
  },
  referralNotes: {
    color: '#475569',
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 8,
  },
  referralCardActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 4,
  },
  referralCardActionButton: {
    flex: 1,
    minWidth: 104,
    minHeight: 42,
    paddingHorizontal: 10,
  },
});
