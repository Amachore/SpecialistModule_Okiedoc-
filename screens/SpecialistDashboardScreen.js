import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import ActionButton from '../components/ActionButton';
import Header from '../components/Header';
import SectionCard from '../components/SectionCard';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';

const APPOINTMENT_STATUSES = new Set(['Pending', 'Approved', 'Completed', 'Cancelled']);

function formatAppointmentDate(appointmentDate) {
  const parsedDate = new Date(appointmentDate);
  if (Number.isNaN(parsedDate.getTime())) {
    return 'Date not set';
  }

  return parsedDate.toLocaleString([], {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function isTodayAppointment(appointmentDate) {
  const parsedDate = new Date(appointmentDate);
  if (Number.isNaN(parsedDate.getTime())) {
    return false;
  }

  const today = new Date();
  return (
    parsedDate.getFullYear() === today.getFullYear() &&
    parsedDate.getMonth() === today.getMonth() &&
    parsedDate.getDate() === today.getDate()
  );
}

function normalizeAppointmentStatus(status) {
  const normalized = String(status || '').trim();
  if (APPOINTMENT_STATUSES.has(normalized)) {
    return normalized;
  }
  const fallback = normalized.charAt(0).toUpperCase() + normalized.slice(1).toLowerCase();
  if (APPOINTMENT_STATUSES.has(fallback)) {
    return fallback;
  }
  return 'Pending';
}

function normalizeAppointmentItem(appointmentItem, index) {
  const patientDetails = appointmentItem.patientDetails || {};
  const medicalHistory = Array.isArray(patientDetails.medicalHistory) ? patientDetails.medicalHistory : [];
  const rawSpecialistNotes = appointmentItem.specialistNotes;
  const specialistNotes =
    typeof rawSpecialistNotes === 'string'
      ? rawSpecialistNotes
      : rawSpecialistNotes?.clinicalFindings ||
        rawSpecialistNotes?.priorNotesReview ||
        appointmentItem.reasonForConsultation ||
        appointmentItem.reason ||
        '';

  return {
    id: appointmentItem.id || appointmentItem.appointmentId || `appointment-${index}`,
    status: normalizeAppointmentStatus(appointmentItem.status || appointmentItem.appointmentStatus),
    appointmentDate:
      appointmentItem.appointmentDate ||
      appointmentItem.scheduledDate ||
      appointmentItem.createdAt ||
      appointmentItem.updatedAt ||
      '',
    specialtyCategory: appointmentItem.specialtyCategory || appointmentItem.department || 'General Medicine',
    urgencyLevel: appointmentItem.urgencyLevel || appointmentItem.urgency || 'Normal',
    referringDoctorName:
      appointmentItem.referringDoctorName ||
      appointmentItem.referringDoctor ||
      appointmentItem.assignedSpecialist ||
      'Referring Physician',
    patientDetails: {
      id: patientDetails.id || appointmentItem.patientId || appointmentItem.patient?.id || '',
      name: patientDetails.name || appointmentItem.patientName || appointmentItem.patient?.name || 'Unknown Patient',
      age: patientDetails.age ?? appointmentItem.patient?.age ?? null,
      gender: patientDetails.gender || appointmentItem.patient?.gender || 'Not specified',
      medicalHistory:
        medicalHistory.length > 0
          ? medicalHistory
          : Array.isArray(appointmentItem.patient?.medicalHistory)
            ? appointmentItem.patient.medicalHistory
            : [],
    },
    specialistNotes,
    refusalReason: appointmentItem.refusalReason || appointmentItem.rejectionNote || '',
  };
}

function normalizeAppointmentFromReferral(referralItem, index) {
  return normalizeAppointmentItem(
    {
      ...referralItem,
      id: referralItem.appointmentId || referralItem.id,
      status: referralItem.appointmentStatus || referralItem.consultationStatus || referralItem.status,
      appointmentDate: referralItem.appointmentDate || referralItem.scheduledDate,
      specialtyCategory: referralItem.specialtyCategory || referralItem.department || referralItem.referringDepartment,
      urgencyLevel: referralItem.urgencyLevel || referralItem.urgency,
      referringDoctorName: referralItem.referringDoctorName || referralItem.referringDoctor,
      patientDetails: {
        ...(referralItem.patientDetails || {}),
        ...(referralItem.patient || {}),
      },
      specialistNotes:
        referralItem.specialistNotes?.clinicalFindings ||
        referralItem.reason ||
        referralItem.referralNote ||
        referralItem.reasonForConsultation ||
        '',
      refusalReason: referralItem.refusalReason || referralItem.rejectionNote || '',
    },
    index
  );
}

export default function SpecialistDashboardScreen({
  specialist,
  appointments = [],
  referralQueue = [],
  onOpenSchedule,
}) {
  const [specialistDashboardTab, setSpecialistDashboardTab] = useState('inbox');
  const [appointmentItems, setAppointmentItems] = useState([]);

  useEffect(() => {
    if (Array.isArray(appointments) && appointments.length > 0) {
      setAppointmentItems(appointments.map(normalizeAppointmentItem));
      return;
    }

    if (Array.isArray(referralQueue) && referralQueue.length > 0) {
      setAppointmentItems(referralQueue.map(normalizeAppointmentFromReferral));
      return;
    }

    setAppointmentItems([]);
  }, [appointments, referralQueue]);

  const appointmentPendingRequests = useMemo(
    () => appointmentItems.filter((appointmentItem) => appointmentItem.status === 'Pending').length,
    [appointmentItems]
  );
  const appointmentApprovedCases = useMemo(
    () => appointmentItems.filter((appointmentItem) => appointmentItem.status === 'Approved').length,
    [appointmentItems]
  );
  const appointmentTodaysConsultations = useMemo(
    () =>
      appointmentItems.filter(
        (appointmentItem) =>
          isTodayAppointment(appointmentItem.appointmentDate) && appointmentItem.status !== 'Cancelled'
      ).length,
    [appointmentItems]
  );
  const appointmentCompletedClearances = useMemo(
    () => appointmentItems.filter((appointmentItem) => appointmentItem.status === 'Completed').length,
    [appointmentItems]
  );

  const appointmentInboxItems = useMemo(
    () =>
      [...appointmentItems].sort(
        (left, right) => new Date(left.appointmentDate).getTime() - new Date(right.appointmentDate).getTime()
      ),
    [appointmentItems]
  );

  const specialistProfile = specialist || {};
  const specialistAvailability = specialistProfile.availability || [];
  const specialistAvailabilityMatrix = specialistProfile.availabilityScheduleMatrix || {};

  return (
    <View style={styles.screen}>
      <Header doctor={specialistProfile} eyebrow="Specialist Command Center" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageTitle}>Specialist Referral Inbox & Appointment Center</Text>
        <Text style={styles.pageSubtitle}>
          Review incoming specialist requests, process approvals, and monitor schedule readiness.
        </Text>

        <View style={styles.statGrid}>
          <StatCard label="Pending Requests" value={appointmentPendingRequests} tone="yellow" icon="time-outline" />
          <StatCard label="Approved Cases" value={appointmentApprovedCases} tone="blue" icon="checkmark-done-outline" />
          <StatCard
            label="Today's Consultations"
            value={appointmentTodaysConsultations}
            tone="green"
            icon="calendar-outline"
          />
          <StatCard
            label="Completed Clearances"
            value={appointmentCompletedClearances}
            tone="slate"
            icon="shield-checkmark-outline"
          />
        </View>

        <View style={styles.specialistTabRow}>
          <ActionButton
            title="Referral Inbox"
            onPress={() => setSpecialistDashboardTab('inbox')}
            tone={specialistDashboardTab === 'inbox' ? 'primary' : 'ghost'}
            style={styles.specialistTabButton}
          />
          <ActionButton
            title="Manage Schedule"
            onPress={() => setSpecialistDashboardTab('schedule')}
            tone={specialistDashboardTab === 'schedule' ? 'primary' : 'ghost'}
            style={styles.specialistTabButton}
          />
        </View>

        {specialistDashboardTab === 'inbox' ? (
          <SectionCard
            title="Incoming Specialist Appointment Requests"
            subtitle="Review and manage medical referral requests forwarded by General Physicians."
          >
            {appointmentInboxItems.map((appointmentItem) => {
              const patientName = appointmentItem.patientDetails?.name || 'Unknown Patient';
              const patientAge = appointmentItem.patientDetails?.age;
              const patientGender = appointmentItem.patientDetails?.gender || 'Not specified';
              const patientMedicalHistory = Array.isArray(appointmentItem.patientDetails?.medicalHistory)
                ? appointmentItem.patientDetails.medicalHistory
                : [];
              return (
                <View key={appointmentItem.id} style={styles.appointmentCard}>
                  <View style={styles.appointmentHeader}>
                    <View style={styles.appointmentHeaderText}>
                      <Text style={styles.appointmentSubjectName}>{patientName}</Text>
                      <Text style={styles.appointmentMeta}>
                        {appointmentItem.specialtyCategory} · {appointmentItem.urgencyLevel}
                      </Text>
                    </View>
                    <StatusBadge status={appointmentItem.status} compact />
                  </View>

                  <Text style={styles.appointmentLine}>
                    <Text style={styles.appointmentLabel}>Date: </Text>
                    {formatAppointmentDate(appointmentItem.appointmentDate)}
                  </Text>
                  <Text style={styles.appointmentLine}>
                    <Text style={styles.appointmentLabel}>Referring Doctor: </Text>
                    {appointmentItem.referringDoctorName}
                  </Text>
                  <Text style={styles.appointmentLine}>
                    <Text style={styles.appointmentLabel}>Patient Details: </Text>
                    {patientAge ?? 'N/A'} yrs · {patientGender}
                  </Text>
                  <Text style={styles.appointmentLine}>
                    <Text style={styles.appointmentLabel}>Medical History: </Text>
                    {patientMedicalHistory.join(', ') || 'No documented history'}
                  </Text>
                  <Text style={styles.appointmentNotes}>{appointmentItem.specialistNotes}</Text>

                  {appointmentItem.refusalReason ? (
                    <Text style={styles.refusalReasonText}>Refusal Reason: {appointmentItem.refusalReason}</Text>
                  ) : null}
                </View>
              );
            })}
            {appointmentInboxItems.length === 0 ? (
              <Text style={styles.emptyText}>No incoming appointment requests.</Text>
            ) : null}
          </SectionCard>
        ) : (
          <SectionCard title="Specialist Schedule Availability" subtitle="Current schedule readiness">
            {specialistAvailability.map((availabilitySlot) => (
              <View key={availabilitySlot.id} style={styles.scheduleSlotRow}>
                <Text style={styles.scheduleSlotDay}>{availabilitySlot.day}</Text>
                <Text style={styles.scheduleSlotHours}>{availabilitySlot.hours}</Text>
                <StatusBadge status={availabilitySlot.active ? 'Approved' : 'Cancelled'} compact />
              </View>
            ))}

            {Object.entries(specialistAvailabilityMatrix).map(([specialistDayKey, specialistDaySlots]) => (
              <View key={specialistDayKey} style={styles.matrixBlock}>
                <Text style={styles.matrixDayTitle}>{specialistDayKey}</Text>
                <Text style={styles.matrixSlotsText}>
                  {specialistDaySlots.length > 0
                    ? specialistDaySlots
                        .filter((specialistSlot) => specialistSlot.available)
                        .map((specialistSlot) => specialistSlot.slot)
                        .join(', ') || 'No active slots'
                    : 'No active slots'}
                </Text>
              </View>
            ))}

            {onOpenSchedule ? (
              <ActionButton title="Open Full Schedule Manager" onPress={onOpenSchedule} tone="muted" />
            ) : null}
          </SectionCard>
        )}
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
  pageTitle: {
    color: '#0f172a',
    fontSize: 22,
    fontWeight: '900',
  },
  pageSubtitle: {
    color: '#64748b',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 5,
    marginBottom: 14,
  },
  statGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 14,
  },
  specialistTabRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  specialistTabButton: {
    flex: 1,
  },
  appointmentCard: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    backgroundColor: '#f8fafc',
  },
  appointmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    gap: 10,
  },
  appointmentHeaderText: {
    flex: 1,
  },
  appointmentSubjectName: {
    color: '#0f172a',
    fontSize: 15,
    fontWeight: '900',
  },
  appointmentMeta: {
    color: '#64748b',
    fontSize: 12,
    marginTop: 2,
  },
  appointmentLine: {
    color: '#334155',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 3,
  },
  appointmentLabel: {
    color: '#334155',
    fontWeight: '800',
  },
  appointmentNotes: {
    color: '#0f172a',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 8,
  },
  refusalReasonText: {
    color: '#991b1b',
    fontSize: 12,
    lineHeight: 17,
    marginTop: 8,
    fontWeight: '700',
  },
  scheduleSlotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    paddingVertical: 9,
    paddingHorizontal: 10,
    marginBottom: 8,
  },
  scheduleSlotDay: {
    flex: 1,
    color: '#0f172a',
    fontSize: 13,
    fontWeight: '800',
  },
  scheduleSlotHours: {
    flex: 1.2,
    color: '#475569',
    fontSize: 12,
  },
  matrixBlock: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    padding: 10,
    marginBottom: 8,
    backgroundColor: '#ffffff',
  },
  matrixDayTitle: {
    color: '#0f172a',
    fontSize: 13,
    fontWeight: '900',
    marginBottom: 3,
  },
  matrixSlotsText: {
    color: '#475569',
    fontSize: 12,
    lineHeight: 17,
  },
  emptyText: {
    color: '#64748b',
    fontSize: 14,
  },
});