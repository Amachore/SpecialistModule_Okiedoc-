/**
 * OKIEDOC+ Specialist Module — Specialist Referral Queue Screen
 * Module Author: Lopez (Specialist Workflow)
 *
 * Displays incoming referrals from general physicians.
 * Supports filter tabs (All / Pending / Accepted / Rejected),
 * a referral detail modal, and the Accept / Reject workflow.
 * Rejecting a referral requires a mandatory reason note.
 */

import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import ActionButton from '../components/ActionButton';
import EmptyState from '../components/EmptyState';
import Header from '../components/Header';
import SectionCard from '../components/SectionCard';
import StatusBadge from '../components/StatusBadge';
import { sanitizeInput } from '../utils/validationUtils';

const FILTER_TABS = [
  { key: 'ALL', label: 'All' },
  { key: 'Pending', label: 'Pending' },
  { key: 'Approved', label: 'Approved' },
  { key: 'Completed', label: 'Completed' },
  { key: 'Cancelled', label: 'Cancelled' },
];

const URGENCY_COLORS = {
  Emergency: '#dc2626',
  Urgent: '#f97316',
  Normal: '#2563eb',
};

function UrgencyTag({ urgency }) {
  const color = URGENCY_COLORS[urgency] || '#2563eb';
  return (
    <View style={[styles.urgencyTag, { backgroundColor: `${color}15` }]}>
      <View style={[styles.urgencyDot, { backgroundColor: color }]} />
      <Text style={[styles.urgencyTagText, { color }]}>{urgency}</Text>
    </View>
  );
}

function ReferralCard({ referral, isSelected, onPress }) {
  const displayStatus = getAppointmentStatus(referral);
  return (
    <TouchableOpacity
      activeOpacity={0.82}
      onPress={onPress}
      style={[styles.card, isSelected && styles.cardSelected]}
    >
      <View style={styles.cardHeader}>
        <View style={styles.cardAvatarWrap}>
          <Text style={styles.cardAvatarText}>{referral.patient.initials}</Text>
        </View>
        <View style={styles.cardMeta}>
          <Text style={styles.cardPatientName}>{referral.patient.name}</Text>
          <Text style={styles.cardRefNumber}>{referral.referralNumber}</Text>
        </View>
        <StatusBadge status={displayStatus} compact />
      </View>

      <View style={styles.cardBody}>
        <View style={styles.cardMetaRow}>
          <Text style={styles.cardMetaLabel}>Referring: </Text>
          <Text style={styles.cardMetaValue}>{referral.referringDoctor}</Text>
        </View>
        <View style={styles.cardMetaRow}>
          <Text style={styles.cardMetaLabel}>Department: </Text>
          <Text style={styles.cardMetaValue}>{referral.referringDepartment}</Text>
        </View>
        <Text style={styles.cardReason} numberOfLines={2}>
          {referral.reason}
        </Text>
      </View>

      <View style={styles.cardFooter}>
        <UrgencyTag urgency={referral.urgency} />
        {displayStatus === 'Approved' && referral.consultationStatus ? (
          <StatusBadge status={referral.consultationStatus} compact />
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

function getAppointmentStatus(referral) {
  if (referral.appointmentStatus) {
    return referral.appointmentStatus;
  }

  if (referral.consultationStatus === 'Completed') {
    return 'Completed';
  }

  if (referral.consultationStatus === 'Cancelled' || referral.status === 'Rejected') {
    return 'Cancelled';
  }

  if (referral.status === 'Accepted') {
    return 'Approved';
  }

  return 'Pending';
}

export default function SpecialistReferralQueueScreen({
  specialist,
  referralQueue,
  selectedReferralId,
  onSelectReferral,
  onAcceptReferral,
  onRejectReferral,
}) {
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [detailReferral, setDetailReferral] = useState(null);
  const [rejectMode, setRejectMode] = useState(false);
  const [rejectionNote, setRejectionNote] = useState('');
  const [rejectionError, setRejectionError] = useState('');

  const filteredQueue = useMemo(() => {
    if (activeFilter === 'ALL') return referralQueue;
    return referralQueue.filter((r) => getAppointmentStatus(r) === activeFilter);
  }, [referralQueue, activeFilter]);

  const openDetail = (referral) => {
    setDetailReferral(referral);
    setRejectMode(false);
    setRejectionNote('');
    setRejectionError('');
  };

  const closeDetail = () => {
    setDetailReferral(null);
    setRejectMode(false);
    setRejectionNote('');
    setRejectionError('');
  };

  const handleAccept = () => {
    if (!detailReferral) return;
    Alert.alert(
      'Accept Referral',
      `Accept referral for ${detailReferral.patient.name} and open a specialist consultation?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Accept',
          onPress: () => {
            onAcceptReferral(detailReferral.id);
            closeDetail();
          },
        },
      ]
    );
  };

  const handleRejectSubmit = () => {
    const sanitized = sanitizeInput(rejectionNote);
    if (!sanitized.trim()) {
      setRejectionError('A rejection reason is required.');
      return;
    }
    if (sanitized.trim().length < 10) {
      setRejectionError('Please provide a more detailed rejection reason (min 10 characters).');
      return;
    }
    Alert.alert(
      'Reject Referral',
      `Reject this referral? Your note will be sent to ${detailReferral.referringDoctor}.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm Rejection',
          style: 'destructive',
          onPress: () => {
            onRejectReferral(detailReferral.id, sanitized.trim());
            closeDetail();
          },
        },
      ]
    );
  };

  const getTabCount = (key) => {
    if (key === 'ALL') return referralQueue.length;
    return referralQueue.filter((r) => getAppointmentStatus(r) === key).length;
  };

  const renderDetail = () => {
    if (!detailReferral) return null;
    const p = detailReferral.patient;
    const detailAppointmentStatus = getAppointmentStatus(detailReferral);
    const isPending = detailAppointmentStatus === 'Pending';
    const specialistSoap = detailReferral.specialistNotes?.soap || {};
    const soapSummary = {
      subjective: specialistSoap.subjective || '',
      objective:
        specialistSoap.objective ||
        detailReferral.specialistNotes?.clinicalFindings ||
        detailReferral.specialistNotes?.priorNotesReview ||
        '',
      assessment:
        specialistSoap.assessment ||
        detailReferral.specialistNotes?.specializedAssessment ||
        detailReferral.specialistNotes?.advancedDiagnosis ||
        detailReferral.diagnosis ||
        '',
      plan:
        specialistSoap.plan ||
        detailReferral.specialistNotes?.treatmentPlan ||
        detailReferral.specialistNotes?.diagnosticPlan ||
        detailReferral.recommendations ||
        detailReferral.referralFeedback ||
        '',
    };
    const hasSoapSummary = Object.values(soapSummary).some((entry) => String(entry).trim().length > 0);

    return (
      <Modal
        visible
        animationType="slide"
        transparent={false}
        onRequestClose={closeDetail}
      >
        <View style={styles.modalScreen}>
          {/* Modal Header */}
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={closeDetail} style={styles.backBtn}>
              <Text style={styles.backBtnText}>← Back</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle} numberOfLines={1}>
              {detailReferral.referralNumber} — {p.name}
            </Text>
            <StatusBadge status={detailAppointmentStatus} compact />
          </View>

          <ScrollView contentContainerStyle={styles.modalContent}>
            {/* Urgency Banner */}
            <View
              style={[
                styles.urgencyBanner,
                { backgroundColor: `${URGENCY_COLORS[detailReferral.urgency]}12` },
              ]}
            >
              <UrgencyTag urgency={detailReferral.urgency} />
              <Text style={styles.urgencyBannerText}>
                Referred by {detailReferral.referringDoctor} · {detailReferral.referringDepartment}
              </Text>
            </View>

            {/* Referral Reason */}
            <SectionCard title="Referral Reason">
              <Text style={styles.reasonText}>{detailReferral.reason}</Text>
            </SectionCard>

            {/* Patient Summary */}
            <SectionCard title="Patient Overview">
              <View style={styles.patientGrid}>
                <View style={styles.patientGridItem}>
                  <Text style={styles.gridLabel}>Patient</Text>
                  <Text style={styles.gridValue}>{p.name}</Text>
                </View>
                <View style={styles.patientGridItem}>
                  <Text style={styles.gridLabel}>Age / Gender</Text>
                  <Text style={styles.gridValue}>{p.age} yrs · {p.gender}</Text>
                </View>
                <View style={styles.patientGridItem}>
                  <Text style={styles.gridLabel}>Blood Type</Text>
                  <Text style={styles.gridValue}>{p.bloodType}</Text>
                </View>
                <View style={styles.patientGridItem}>
                  <Text style={styles.gridLabel}>Chief Complaint</Text>
                  <Text style={styles.gridValue}>{p.complaint}</Text>
                </View>
              </View>
            </SectionCard>

            {/* Vitals */}
            <SectionCard title="Vitals (at Triage)">
              <View style={styles.vitalsGrid}>
                {Object.entries(p.vitalSigns || {}).map(([key, value]) => (
                  <View key={key} style={styles.vitalItem}>
                    <Text style={styles.vitalLabel}>
                      {key.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase())}
                    </Text>
                    <Text style={styles.vitalValue}>{value}</Text>
                  </View>
                ))}
              </View>
            </SectionCard>

            {/* Allergies */}
            {p.allergies && p.allergies.length > 0 && (
              <SectionCard title="Known Allergies">
                <View style={styles.tagRow}>
                  {p.allergies.map((allergy) => (
                    <View key={allergy} style={styles.allergyTag}>
                      <Text style={styles.allergyTagText}>{allergy}</Text>
                    </View>
                  ))}
                </View>
              </SectionCard>
            )}

            {/* Nurse Notes */}
            {p.nurseNotes ? (
              <SectionCard title="Triage Notes">
                <Text style={styles.nurseNotesText}>{p.nurseNotes}</Text>
              </SectionCard>
            ) : null}

            <SectionCard
              title="Specialist SOAP Summary"
              subtitle="Read-only SOAP documented during specialist consultation."
            >
              {hasSoapSummary ? (
                <View style={styles.soapSummaryList}>
                  <View style={styles.soapSummaryItem}>
                    <Text style={styles.soapSummaryLabel}>Subjective (S)</Text>
                    <Text style={styles.soapSummaryValue}>{soapSummary.subjective}</Text>
                  </View>
                  <View style={styles.soapSummaryItem}>
                    <Text style={styles.soapSummaryLabel}>Objective (O)</Text>
                    <Text style={styles.soapSummaryValue}>{soapSummary.objective}</Text>
                  </View>
                  <View style={styles.soapSummaryItem}>
                    <Text style={styles.soapSummaryLabel}>Assessment (A)</Text>
                    <Text style={styles.soapSummaryValue}>{soapSummary.assessment}</Text>
                  </View>
                  <View style={styles.soapSummaryItem}>
                    <Text style={styles.soapSummaryLabel}>Plan (P)</Text>
                    <Text style={styles.soapSummaryValue}>{soapSummary.plan}</Text>
                  </View>
                </View>
              ) : (
                <Text style={styles.soapSummaryEmpty}>No SOAP summary has been submitted yet.</Text>
              )}
            </SectionCard>

            {/* Rejection Note (if already rejected) */}
            {detailAppointmentStatus === 'Cancelled' && detailReferral.rejectionNote ? (
              <SectionCard title="Rejection Note">
                <Text style={styles.rejectionDisplayText}>{detailReferral.rejectionNote}</Text>
              </SectionCard>
            ) : null}

            {/* Accept / Reject Actions */}
            {isPending && !rejectMode && (
              <View style={styles.actionRow}>
                <ActionButton
                  title="Accept Referral"
                  onPress={handleAccept}
                  tone="success"
                  style={styles.halfButton}
                />
                <ActionButton
                  title="Reject Referral"
                  onPress={() => setRejectMode(true)}
                  tone="danger"
                  style={styles.halfButton}
                />
              </View>
            )}

            {/* Reject Reason Form */}
            {isPending && rejectMode && (
              <SectionCard title="Reject Referral" subtitle="Provide a clear reason for the referring physician.">
                <TextInput
                  style={[styles.rejectInput, rejectionError ? styles.rejectInputError : null]}
                  placeholder="Enter rejection reason (required)..."
                  placeholderTextColor="#94a3b8"
                  value={rejectionNote}
                  onChangeText={(text) => {
                    setRejectionNote(text);
                    if (rejectionError) setRejectionError('');
                  }}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  maxLength={500}
                  autoCapitalize="sentences"
                />
                {rejectionError ? (
                  <Text style={styles.rejectErrorText}>{rejectionError}</Text>
                ) : null}
                <Text style={styles.rejectCharCount}>{rejectionNote.length}/500</Text>
                <View style={styles.actionRow}>
                  <ActionButton
                    title="Cancel"
                    onPress={() => {
                      setRejectMode(false);
                      setRejectionNote('');
                      setRejectionError('');
                    }}
                    tone="ghost"
                    style={styles.halfButton}
                  />
                  <ActionButton
                    title="Submit Rejection"
                    onPress={handleRejectSubmit}
                    tone="danger"
                    style={styles.halfButton}
                  />
                </View>
              </SectionCard>
            )}

            {/* Open Consultation Button for Accepted */}
            {detailAppointmentStatus === 'Approved' && (
              <ActionButton
                title="Open Specialist Consultation"
                onPress={() => {
                  closeDetail();
                  onSelectReferral(detailReferral.id);
                }}
                tone="primary"
              />
            )}
          </ScrollView>
        </View>
      </Modal>
    );
  };

  return (
    <View style={styles.screen}>
      <Header doctor={specialist} eyebrow="Specialist Workflow" />

      <FlatList
        data={filteredQueue}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.pageIntro}>
            <Text style={styles.pageTitle}>Referral Queue</Text>
            <Text style={styles.pageSubtitle}>
              Incoming referrals from general physicians. Review, accept, or return referrals to the referring doctor.
            </Text>

            {/* Filter Tabs */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterRow}
            >
              {FILTER_TABS.map((tab) => {
                const active = tab.key === activeFilter;
                return (
                  <TouchableOpacity
                    key={tab.key}
                    activeOpacity={0.82}
                    onPress={() => setActiveFilter(tab.key)}
                    style={[styles.filterTab, active && styles.filterTabActive]}
                  >
                    <Text style={[styles.filterTabText, active && styles.filterTabTextActive]}>
                      {tab.label}
                    </Text>
                    <View style={[styles.filterBadge, active && styles.filterBadgeActive]}>
                      <Text style={[styles.filterBadgeText, active && styles.filterBadgeTextActive]}>
                        {getTabCount(tab.key)}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            title="No referrals"
            subtitle={
              activeFilter === 'ALL'
                ? 'No referrals in your queue yet.'
                : `No ${activeFilter.toLowerCase()} referrals.`
            }
          />
        }
        renderItem={({ item }) => (
          <ReferralCard
            referral={item}
            isSelected={item.id === selectedReferralId}
            onPress={() => openDetail(item)}
          />
        )}
      />

      {renderDetail()}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f5f7fb',
  },
  listContent: {
    paddingBottom: 24,
  },
  pageIntro: {
    padding: 18,
    paddingBottom: 0,
  },
  pageTitle: {
    color: '#0f172a',
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 4,
  },
  pageSubtitle: {
    color: '#64748b',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 14,
  },
  filterRow: {
    gap: 8,
    paddingBottom: 14,
  },
  filterTab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#dbeafe',
    backgroundColor: '#ffffff',
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  filterTabActive: {
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff',
  },
  filterTabText: {
    color: '#475569',
    fontSize: 13,
    fontWeight: '800',
  },
  filterTabTextActive: {
    color: '#1d4ed8',
  },
  filterBadge: {
    minWidth: 20,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  filterBadgeActive: {
    backgroundColor: '#dbeafe',
  },
  filterBadgeText: {
    color: '#64748b',
    fontSize: 10,
    fontWeight: '900',
  },
  filterBadgeTextActive: {
    color: '#1d4ed8',
  },
  // Referral Card
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e6edf5',
    marginHorizontal: 18,
    marginTop: 12,
    padding: 14,
    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.05)',
  },
  cardSelected: {
    borderColor: '#2563eb',
    backgroundColor: '#fafcff',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  cardAvatarWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardAvatarText: {
    color: '#1d4ed8',
    fontSize: 14,
    fontWeight: '900',
  },
  cardMeta: {
    flex: 1,
  },
  cardPatientName: {
    color: '#0f172a',
    fontSize: 15,
    fontWeight: '900',
  },
  cardRefNumber: {
    color: '#64748b',
    fontSize: 12,
    marginTop: 1,
  },
  cardBody: {
    gap: 3,
    marginBottom: 10,
  },
  cardMetaRow: {
    flexDirection: 'row',
  },
  cardMetaLabel: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: '700',
  },
  cardMetaValue: {
    color: '#334155',
    fontSize: 12,
    flex: 1,
    flexWrap: 'wrap',
  },
  cardReason: {
    color: '#475569',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 4,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  urgencyTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  urgencyDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  urgencyTagText: {
    fontSize: 11,
    fontWeight: '800',
  },
  // Modal
  modalScreen: {
    flex: 1,
    backgroundColor: '#f5f7fb',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#ffffff',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#e6edf5',
    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.06)',
  },
  backBtn: {
    paddingVertical: 4,
    paddingRight: 6,
  },
  backBtnText: {
    color: '#1d4ed8',
    fontSize: 14,
    fontWeight: '800',
  },
  modalTitle: {
    flex: 1,
    color: '#0f172a',
    fontSize: 15,
    fontWeight: '900',
  },
  modalContent: {
    padding: 18,
    paddingBottom: 32,
    gap: 0,
  },
  urgencyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },
  urgencyBannerText: {
    color: '#334155',
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  reasonText: {
    color: '#334155',
    fontSize: 14,
    lineHeight: 21,
  },
  patientGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  patientGridItem: {
    width: '47%',
  },
  gridLabel: {
    color: '#64748b',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 3,
  },
  gridValue: {
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '700',
  },
  vitalsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  vitalItem: {
    width: '47%',
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e6edf5',
    padding: 10,
  },
  vitalLabel: {
    color: '#64748b',
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 4,
  },
  vitalValue: {
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '900',
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  allergyTag: {
    backgroundColor: '#fef2f2',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#fecaca',
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  allergyTagText: {
    color: '#dc2626',
    fontSize: 12,
    fontWeight: '700',
  },
  nurseNotesText: {
    color: '#334155',
    fontSize: 14,
    lineHeight: 21,
  },
  soapSummaryList: {
    gap: 10,
  },
  soapSummaryItem: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e6edf5',
    borderRadius: 10,
    padding: 10,
  },
  soapSummaryLabel: {
    color: '#475569',
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 4,
  },
  soapSummaryValue: {
    color: '#0f172a',
    fontSize: 13,
    lineHeight: 19,
  },
  soapSummaryEmpty: {
    color: '#64748b',
    fontSize: 13,
    lineHeight: 19,
    fontStyle: 'italic',
  },
  rejectionDisplayText: {
    color: '#dc2626',
    fontSize: 14,
    lineHeight: 21,
    fontStyle: 'italic',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  halfButton: {
    flex: 1,
  },
  rejectInput: {
    minHeight: 100,
    borderWidth: 1.5,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#ffffff',
    color: '#0f172a',
    fontSize: 14,
    lineHeight: 20,
    textAlignVertical: 'top',
  },
  rejectInputError: {
    borderColor: '#dc2626',
    backgroundColor: '#fef2f2',
  },
  rejectErrorText: {
    color: '#dc2626',
    fontSize: 12,
    fontWeight: '500',
    marginTop: 6,
  },
  rejectCharCount: {
    color: '#94a3b8',
    fontSize: 11,
    textAlign: 'right',
    marginTop: 4,
  },
});
