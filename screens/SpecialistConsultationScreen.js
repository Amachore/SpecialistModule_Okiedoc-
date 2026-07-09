import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, useWindowDimensions, View } from 'react-native';

import ActionButton from '../components/ActionButton';
import ChatBox from '../components/ChatBox';
import EmptyState from '../components/EmptyState';
import ErrorAlert from '../components/ErrorAlert';
import ConfirmationDialog from '../components/ConfirmationDialog';
import FormTextInput from '../components/FormTextInput';
import Header from '../components/Header';
import PatientInfoCard from '../components/PatientInfoCard';
import SectionCard from '../components/SectionCard';
import SOAPInput from '../components/SOAPInput';
import StatusBadge from '../components/StatusBadge';
import TopSegmentTabs from '../components/TopSegmentTabs';
import { getFallbackSampleProfile } from '../data/sampleCaseProfiles';
import { formatValidationErrors, sanitizeInput, validateLabRequest, validateMedication, validateNumber, validateRequired, validateSoapNotes, validateTextField } from '../utils/validationUtils';

const segmentTabs = [
  { key: 'info', label: 'Info' },
  { key: 'request', label: 'Request' },
  { key: 'triage', label: 'Triage' },
  { key: 'records', label: 'Records' },
  { key: 'soap', label: 'Findings' },
  { key: 'history', label: 'History' },
  { key: 'prescription', label: 'Prescription' },
  { key: 'labs', label: 'Lab Requests' },
  { key: 'certificate', label: 'Med Certificate' },
  { key: 'chat', label: 'Chat' },
];

const APPOINTMENT_STATUSES = new Set(['Pending', 'Approved', 'Completed', 'Cancelled']);
const defaultActiveDiseases = ['Hypertension', 'Diabetes', 'Asthma', 'Heart Disease', 'Kidney Disease', 'Thyroid Disorder', 'Cancer', 'Arthritis'];
const labTestColumns = [
  ['Complete Blood Count (CBC)', 'Lipid Profile', 'HbA1c', 'Kidney Function Test (KFT)', 'Chest X-ray', 'Ultrasound', 'Hepatitis B  Surface Antigen)', 'Pregnancy Test (HCG)'],
  ['Urinalysis', 'Blood Glucose (FBS)', 'Liver Function Test (LFT)', 'Thyroid Function Test', 'Electrocardiogram (ECG)', 'Echocardiogram', 'Stool Examination', 'HIV Test'],
];

function normalizeAppointmentStatus(status) {
  const s = String(status || '').trim();
  if (APPOINTMENT_STATUSES.has(s)) return s;
  const f = s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
  return APPOINTMENT_STATUSES.has(f) ? f : 'Pending';
}

function firstDefined(...values) {
  for (const value of values) {
    const text = String(value).trim();
    if (value !== undefined && value !== null && text !== '' && text.toLowerCase() !== 'null' && text.toLowerCase() !== 'undefined') {
      return value;
    }
  }
  return null;
}

function toStringArray(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter((item) => item && item.toLowerCase() !== 'null' && item.toLowerCase() !== 'undefined');
  }
  if (value === undefined || value === null) {
    return [];
  }
  const text = String(value).trim();
  if (!text || text.toLowerCase() === 'null' || text.toLowerCase() === 'undefined') {
    return [];
  }
  return text.includes(';') ? text.split(';').map((item) => item.trim()).filter(Boolean) : [text];
}

function arrayOrFallback(value, fallbackArray) {
  return Array.isArray(value) && value.length > 0 ? value : fallbackArray;
}

function formatAgeLabel(age) {
  const text = String(age).trim();
  if (age === undefined || age === null || text === '' || text.toLowerCase() === 'null' || text.toLowerCase() === 'undefined') {
    return 'N/A';
  }
  return `${text} years`;
}

function buildFallbackPatient(referral) {
  const p = referral.patient || {};
  const patientName = firstDefined(p.name, referral.patientName, referral.name, 'Patient');
  const patientId = String(firstDefined(p.id, referral.patientId, referral.id, '') || '').trim().toLowerCase();
  const normalizedPatientName = String(patientName || '').trim().toLowerCase();
  const sampleProfile = getFallbackSampleProfile(normalizedPatientName, patientId);
  const createFallbackMessages = () => {
    const messageSeed = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    return sampleProfile.messages.map((message, index) => ({
      ...message,
      id: `msg-${message.type}-${messageSeed}-${index}`,
    }));
  };
  const queueNumber = firstDefined(referral.queueNumber, referral.referralNumber, referral.id);
  const consultationType = firstDefined(referral.consultationType, referral.appointmentType, p.consultationType, sampleProfile.consultationType);
  const age = firstDefined(referral.patient && referral.patient.age, referral.patientAge, referral.age, p.age, sampleProfile.age);
  const gender = firstDefined(referral.patient && referral.patient.gender, referral.patientGender, referral.gender, p.gender, sampleProfile.gender);
  const bloodType = firstDefined(referral.patient && referral.patient.bloodType, referral.patientBloodType, referral.bloodType, p.bloodType, sampleProfile.bloodType);
  const contact = firstDefined(referral.patient && referral.patient.contact, referral.patientContact, referral.contact, referral.patientContactNumber, referral.contactNumber, p.contact, sampleProfile.contact);
  const allergies = toStringArray(firstDefined(p.allergies, referral.allergies));
  const pastDiseases = firstDefined(
    p.completeMedicalHistory && p.completeMedicalHistory.pastDiseases,
    p.medicalHistory,
    referral.patientMedicalHistory,
    referral.medicalHistory,
    referral.completeMedicalHistory && referral.completeMedicalHistory.pastDiseases,
  );
  const medicalHistory = toStringArray(pastDiseases);
  const completeMedicalHistory = p.completeMedicalHistory || referral.completeMedicalHistory || {};
  const patientVitalSigns = (referral.patient && referral.patient.vitalSigns) || p.vitalSigns || {};
  const resolvedPastDiseases = firstDefined(
    completeMedicalHistory.pastDiseases,
    medicalHistory.length ? medicalHistory.join('; ') : null,
    sampleProfile.completeMedicalHistory.pastDiseases,
  );
  const consultationHistory = arrayOrFallback(p.consultationHistory, sampleProfile.consultationHistory);
  return {
    id: p.id || referral.patientId || sampleProfile.name.toLowerCase().replace(/\s+/g, '-'),
    name: firstDefined(patientName, sampleProfile.name),
    queueNumber: queueNumber || sampleProfile.queueNumber,
    age,
    gender,
    bloodType,
    specialty: p.specialty || referral.specialty || sampleProfile.specialty,
    consultationType,
    complaint: p.complaint || referral.reason || sampleProfile.complaint,
    nurseNotes: p.nurseNotes || sampleProfile.nurseNotes,
    triagedTime: p.triagedTime || sampleProfile.triagedTime,
    vitalSigns: {
      bloodPressure: firstDefined(patientVitalSigns.bloodPressure, referral.vitalSigns && referral.vitalSigns.bloodPressure, sampleProfile.vitalSigns.bloodPressure),
      heartRate: firstDefined(patientVitalSigns.heartRate, referral.vitalSigns && referral.vitalSigns.heartRate, sampleProfile.vitalSigns.heartRate),
      temperature: firstDefined(patientVitalSigns.temperature, referral.vitalSigns && referral.vitalSigns.temperature, sampleProfile.vitalSigns.temperature),
      oxygenSaturation: firstDefined(patientVitalSigns.oxygenSaturation, referral.vitalSigns && referral.vitalSigns.oxygenSaturation, sampleProfile.vitalSigns.oxygenSaturation)
    },
    completeMedicalHistory: {
      activeDiseases: toStringArray(firstDefined(completeMedicalHistory.activeDiseases, p.activeDiseases, referral.activeDiseases, sampleProfile.completeMedicalHistory.activeDiseases)),
      allergies: allergies.length ? allergies : sampleProfile.completeMedicalHistory.allergies,
      pastDiseases: resolvedPastDiseases,
      familyHistory: firstDefined(completeMedicalHistory.familyHistory, p.familyHistory, referral.familyHistory, sampleProfile.completeMedicalHistory.familyHistory),
      socialHistory: {
        smoking: firstDefined(completeMedicalHistory.socialHistory && completeMedicalHistory.socialHistory.smoking, p.socialHistory && p.socialHistory.smoking, referral.socialHistory && referral.socialHistory.smoking, sampleProfile.completeMedicalHistory.socialHistory.smoking),
        drinking: firstDefined(completeMedicalHistory.socialHistory && completeMedicalHistory.socialHistory.drinking, p.socialHistory && p.socialHistory.drinking, referral.socialHistory && referral.socialHistory.drinking, sampleProfile.completeMedicalHistory.socialHistory.drinking),
        lifestyleNotes: firstDefined(completeMedicalHistory.socialHistory && completeMedicalHistory.socialHistory.lifestyleNotes, p.socialHistory && p.socialHistory.lifestyleNotes, referral.socialHistory && referral.socialHistory.lifestyleNotes, sampleProfile.completeMedicalHistory.socialHistory.lifestyleNotes)
      },
      surgeries: firstDefined(completeMedicalHistory.surgeries, p.surgeries, referral.surgeries, sampleProfile.completeMedicalHistory.surgeries),
      currentMedications: toStringArray(firstDefined(completeMedicalHistory.currentMedications, p.currentMedications, referral.currentMedications, sampleProfile.completeMedicalHistory.currentMedications))
    },
    contact,
    contactNumber: firstDefined(referral.patient && referral.patient.contactNumber, referral.patientContactNumber, referral.contactNumber, p.contactNumber, contact),
    allergies: allergies.length ? allergies : sampleProfile.completeMedicalHistory.allergies,
    medicalHistory: medicalHistory.length ? medicalHistory : sampleProfile.medicalHistory,
    consultationHistory,
    prescriptions: Array.isArray(p.prescriptions) ? p.prescriptions : [],
    labRequests: Array.isArray(p.labRequests) ? p.labRequests : [],
    medicalCertificates: Array.isArray(p.medicalCertificates) ? p.medicalCertificates : [],
    messages: Array.isArray(p.messages) && p.messages.length > 0 ? p.messages : createFallbackMessages(),
    soapNotes: referral.specialistNotes && referral.specialistNotes.soap ? referral.specialistNotes.soap : (p.soapNotes || sampleProfile.soapNotes),
    labRequestInstructions: p.labRequestInstructions || '',
    consultationRequestStatus: p.consultationRequestStatus || referral.appointmentStatus || 'Pending',
    requestDecisionNote: p.requestDecisionNote || referral.requestDecisionNote || '',
  };
}

const normalizeSoapNotes = (soapNotes = {}) => ({
  subjective: soapNotes.subjective || '',
  objective: soapNotes.objective || '',
  assessment: soapNotes.assessment || '',
  plan: soapNotes.plan || '',
});

const clonePrescriptions = (items = []) => items.map((med, index) => ({ ...med, id: med.id || `rx-draft-${Date.now()}-${index}` }));
const getPatientCertificate = (patient) => patient.medicalCertificates?.[0] || { id: 'draft-certificate', patientName: patient.name, diagnosis: '', restDays: '', notes: '' };
const formatTimer = (seconds) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
const makeLabRequest = (testName, instructions = '') => ({ id: `lab-${Date.now()}-${testName}`, testName, reason: 'Requested during consultation', priority: 'Routine', notes: sanitizeInput(instructions) });

function Detail({ label, value }) {
  return <View style={styles.detailBox}><Text style={styles.detailLabel}>{label}</Text><Text style={styles.detailValue}>{value}</Text></View>;
}

function HistoryChip({ label, tone = 'neutral' }) {
  return <View style={[styles.historyChip, tone === 'danger' && styles.historyChipDanger]}><Text style={[styles.historyChipText, tone === 'danger' && styles.historyChipTextDanger]}>{label}</Text></View>;
}

function FieldInput({ label, value, onChangeText, placeholder, keyboardType, multiline, editable = true, maxLength }) {
  return (
    <View style={styles.fieldWrapper}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor="#94a3b8" keyboardType={keyboardType} multiline={multiline} maxLength={maxLength} editable={editable} textAlignVertical={multiline ? 'top' : 'center'} style={[styles.fieldInput, multiline && styles.multilineInput, !editable && styles.disabledInput]} />
    </View>
  );
}

function HistoryTextBlock({ label, value, placeholder, compact }) {
  return (
    <View style={[styles.historyField, compact && styles.historyFieldCompact]}>
      <Text style={styles.historyFieldLabel}>{label}</Text>
      <View style={styles.historyFieldBox}>
        <Text style={[styles.historyFieldText, !value && styles.historyPlaceholderText]}>
          {value || placeholder}
        </Text>
      </View>
    </View>
  );
}

export default function SpecialistConsultationScreen({ specialist, referral, onUpdateReferral, onSubmitSpecialistConsultationResult }) {
  const { height: windowHeight } = useWindowDimensions();
  const scrollRef = useRef(null);
  const labInputRef = useRef(null);
  const patient = referral.patient || {};
  const fallback = useMemo(() => buildFallbackPatient(referral), [referral]);

  const [activeSegment, setActiveSegment] = useState('info');
  const [elapsedSeconds, setElapsedSeconds] = useState(4);
  const [isVideoCallActive, setIsVideoCallActive] = useState(false);
  const [videoCallStartTime, setVideoCallStartTime] = useState(null);
  const [appointmentStatus, setAppointmentStatus] = useState(normalizeAppointmentStatus(referral.appointmentStatus || referral.consultationStatus || referral.status));
  const [rejectionReason, setRejectionReason] = useState('');
  const [error, setError] = useState('');
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
  const [medicationToDelete, setMedicationToDelete] = useState(null);
  const [soapDraft, setSoapDraft] = useState(() => normalizeSoapNotes(fallback.soapNotes));
  const [isEditingSoap, setIsEditingSoap] = useState(true);
  const [prescriptionDrafts, setPrescriptionDrafts] = useState(() => clonePrescriptions(fallback.prescriptions));
  const [isEditingPrescription, setIsEditingPrescription] = useState(true);
  const [labRequests, setLabRequests] = useState(() => fallback.labRequests);
  const [labInstructionsDraft, setLabInstructionsDraft] = useState(fallback.labRequestInstructions || '');
  const [isEditingLabInstructions, setIsEditingLabInstructions] = useState(!fallback.labRequestInstructions);
  const [certificateDraft, setCertificateDraft] = useState(() => getPatientCertificate(fallback));
  const [isRejecting, setIsRejecting] = useState(false);
  const [isEditingCertificate, setIsEditingCertificate] = useState(true);
  const [messages, setMessages] = useState(() => fallback.messages);
  const [customLabTestName, setCustomLabTestName] = useState('');
  const [openFrequencyMedicationId, setOpenFrequencyMedicationId] = useState(null);
  const [isSubmittingCompletion, setIsSubmittingCompletion] = useState(false);

  const frequencyPickerListMaxHeight = Math.min(360, Math.max(220, windowHeight - 260));
  const completeMedicalHistory = fallback.completeMedicalHistory || {};
  const consultationHistory = Array.isArray(patient.consultationHistory) && patient.consultationHistory.length
    ? patient.consultationHistory
    : (Array.isArray(fallback.consultationHistory) ? fallback.consultationHistory : []);

const patientProfile = useMemo(() => {
  const referralPatient = referral.patient || {};
  const referralCompleteMedicalHistory = referral.completeMedicalHistory || {};
  const patientCompleteMedicalHistory = patient.completeMedicalHistory || {};
  const fallbackCompleteMedicalHistory = fallback.completeMedicalHistory || {};
  const referralSocialHistory = referralCompleteMedicalHistory.socialHistory || referral.socialHistory || {};
  const patientSocialHistory = patientCompleteMedicalHistory.socialHistory || patient.socialHistory || {};
  const fallbackSocialHistory = fallbackCompleteMedicalHistory.socialHistory || {};
  const completedSpecialistNotes = referral.consultationStatus === 'Completed' ? (referral.specialistNotes || {}) : {};
  const mergedCompleteMedicalHistory = {
    ...fallbackCompleteMedicalHistory,
    ...patientCompleteMedicalHistory,
    ...referralCompleteMedicalHistory,
    activeDiseases: toStringArray(firstDefined(
      referralCompleteMedicalHistory.activeDiseases,
      referral.activeDiseases,
      patientCompleteMedicalHistory.activeDiseases,
      patient.activeDiseases,
      fallbackCompleteMedicalHistory.activeDiseases,
    )),
    allergies: toStringArray(firstDefined(
      referralCompleteMedicalHistory.allergies,
      referral.allergies,
      patientCompleteMedicalHistory.allergies,
      patient.allergies,
      fallbackCompleteMedicalHistory.allergies,
    )),
    pastDiseases: firstDefined(
      referralCompleteMedicalHistory.pastDiseases,
      referral.patientMedicalHistory,
      referral.medicalHistory,
      patientCompleteMedicalHistory.pastDiseases,
      patient.medicalHistory,
      fallbackCompleteMedicalHistory.pastDiseases,
      'Not specified',
    ),
    familyHistory: firstDefined(
      referralCompleteMedicalHistory.familyHistory,
      referral.familyHistory,
      patientCompleteMedicalHistory.familyHistory,
      patient.familyHistory,
      fallbackCompleteMedicalHistory.familyHistory,
      'Not specified',
    ),
    socialHistory: {
      smoking: firstDefined(referralSocialHistory.smoking, patientSocialHistory.smoking, fallbackSocialHistory.smoking, 'Not specified'),
      drinking: firstDefined(referralSocialHistory.drinking, patientSocialHistory.drinking, fallbackSocialHistory.drinking, 'Not specified'),
      lifestyleNotes: firstDefined(referralSocialHistory.lifestyleNotes, patientSocialHistory.lifestyleNotes, fallbackSocialHistory.lifestyleNotes, 'Not specified'),
    },
    surgeries: firstDefined(
      referralCompleteMedicalHistory.surgeries,
      referral.surgeries,
      patientCompleteMedicalHistory.surgeries,
      patient.surgeries,
      fallbackCompleteMedicalHistory.surgeries,
      'Not specified',
    ),
    currentMedications: toStringArray(firstDefined(
      referralCompleteMedicalHistory.currentMedications,
      referral.currentMedications,
      patientCompleteMedicalHistory.currentMedications,
      patient.currentMedications,
      fallbackCompleteMedicalHistory.currentMedications,
    )),
  };
  const profile = {
    ...fallback,
    ...patient,
    name: patient.name || referral.patient?.name || fallback.name,
    queueNumber: referral.queueNumber || fallback.queueNumber,
    consultationType: patient.consultationType || referral.consultationType || referral.appointmentType || fallback.consultationType,
    age: patient.age || referral.patient?.age || fallback.age,
    gender: patient.gender || referral.patient?.gender || fallback.gender,
    bloodType: patient.bloodType || referral.patient?.bloodType || fallback.bloodType,
    contact: patient.contact || referral.patient?.contact || fallback.contact,
    contactNumber: patient.contactNumber || referral.patient?.contactNumber || patient.contact || referral.patient?.contact || fallback.contact,
    complaint: patient.complaint || referral.reason || fallback.complaint,
    nurseNotes: patient.nurseNotes || fallback.nurseNotes,
    triagedTime: patient.triagedTime || fallback.triagedTime,
    allergies: toStringArray(firstDefined(referral.allergies, referralPatient.allergies, patient.allergies, fallback.allergies)),
    medicalHistory: toStringArray(firstDefined(referral.medicalHistory, referral.patientMedicalHistory, referralPatient.medicalHistory, patient.medicalHistory, patientCompleteMedicalHistory.pastDiseases, mergedCompleteMedicalHistory.pastDiseases, fallback.medicalHistory)),
    vitalSigns: {
      bloodPressure: firstDefined(referralPatient.vitalSigns && referralPatient.vitalSigns.bloodPressure, referral.vitalSigns && referral.vitalSigns.bloodPressure, patient.vitalSigns && patient.vitalSigns.bloodPressure, fallback.vitalSigns && fallback.vitalSigns.bloodPressure, null),
      heartRate: firstDefined(referralPatient.vitalSigns && referralPatient.vitalSigns.heartRate, referral.vitalSigns && referral.vitalSigns.heartRate, patient.vitalSigns && patient.vitalSigns.heartRate, fallback.vitalSigns && fallback.vitalSigns.heartRate, null),
      temperature: firstDefined(referralPatient.vitalSigns && referralPatient.vitalSigns.temperature, referral.vitalSigns && referral.vitalSigns.temperature, patient.vitalSigns && patient.vitalSigns.temperature, fallback.vitalSigns && fallback.vitalSigns.temperature, null),
      oxygenSaturation: firstDefined(referralPatient.vitalSigns && referralPatient.vitalSigns.oxygenSaturation, referral.vitalSigns && referral.vitalSigns.oxygenSaturation, patient.vitalSigns && patient.vitalSigns.oxygenSaturation, fallback.vitalSigns && fallback.vitalSigns.oxygenSaturation, null),
    },
    completeMedicalHistory: mergedCompleteMedicalHistory,
    soapNotes: (referral.consultationStatus === 'Completed' && referral.specialistNotes?.soap)
      ? referral.specialistNotes.soap
      : (patient.soapNotes || {
        subjective: 'Patient reports persistent wheezing...',
        objective: 'Clear lungs on auscultation...',
        assessment: 'Asthma exacerbation',
        plan: 'Increase inhaler frequency.',
      }),
    prescriptions: prescriptionDrafts,
    labRequests,
    medicalCertificates: certificateDraft ? [certificateDraft] : fallback.medicalCertificates,
    messages,
    labRequestInstructions: labInstructionsDraft,
    consultationRequestStatus: appointmentStatus,
  };
  console.log('patientProfile', profile);
  return profile;
}, [appointmentStatus, certificateDraft, fallback, labInstructionsDraft, labRequests, messages, patient, prescriptionDrafts, referral, soapDraft]);

  const triageVitalSigns = useMemo(() => {
    const v = patientProfile.vitalSigns || {};
    return [
      { label: 'Blood Pressure', value: v.bloodPressure || 'Not available' },
      { label: 'Heart Rate', value: v.heartRate || 'Not available' },
      { label: 'Temperature', value: v.temperature || 'Not available' },
      { label: 'Oxygen Saturation', value: v.oxygenSaturation || 'Not available' },
    ];
  }, [patientProfile.vitalSigns]);

  const isPrescriptionDirty = useMemo(() => JSON.stringify(prescriptionDrafts) !== JSON.stringify(fallback.prescriptions), [fallback.prescriptions, prescriptionDrafts]);
  const isCertificateDirty = useMemo(() => JSON.stringify(certificateDraft) !== JSON.stringify(getPatientCertificate(fallback)), [certificateDraft, fallback]);
  const isSoapDirty = useMemo(() => JSON.stringify(soapDraft) !== JSON.stringify(normalizeSoapNotes(fallback.soapNotes)), [fallback.soapNotes, soapDraft]);
  const isLabInstructionsDirty = useMemo(() => labInstructionsDraft !== (fallback.labRequestInstructions || ''), [fallback.labRequestInstructions, labInstructionsDraft]);

  useEffect(() => {
    setActiveSegment('info');
    setAppointmentStatus(normalizeAppointmentStatus(referral.appointmentStatus || referral.consultationStatus || referral.status));
    setRejectionReason('');
    const refreshed = buildFallbackPatient(referral);
    setSoapDraft(normalizeSoapNotes(refreshed.soapNotes));
    setPrescriptionDrafts(clonePrescriptions(refreshed.prescriptions));
    setLabRequests(refreshed.labRequests);
    setLabInstructionsDraft(refreshed.labRequestInstructions || '');
    setIsEditingLabInstructions(!refreshed.labRequestInstructions);
    setCertificateDraft(getPatientCertificate(refreshed));
    setMessages(refreshed.messages);
  }, [referral]);

  useEffect(() => {
    const timer = setInterval(() => setElapsedSeconds((seconds) => seconds + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const updateReferralState = useCallback((nextStatus, extraPatch = {}) => {
    if (typeof onUpdateReferral !== 'function') return;
    onUpdateReferral(referral.id, (currentReferral) => ({ ...currentReferral, status: nextStatus, consultationStatus: nextStatus, appointmentStatus: nextStatus, ...extraPatch }));
  }, [onUpdateReferral, referral.id]);

  const handleStartVideoCall = useCallback(() => {
    if (isVideoCallActive) {
      Alert.alert('Video Call', 'Video call is already active.');
      return;
    }
    setIsVideoCallActive(true);
    setVideoCallStartTime(new Date());
    Alert.alert(
      'Video Call Started',
      `Secure consultation call with ${patientProfile.name} is now active.\n\nYou can end the call at any time by pressing the "End Video Call" button.`,
      [{ text: 'OK' }]
    );
  }, [isVideoCallActive, patientProfile.name]);

  const handleEndVideoCall = useCallback(() => {
    if (!isVideoCallActive) {
      Alert.alert('No Active Call', 'There is no active video call.');
      return;
    }
    const callDuration = videoCallStartTime ? formatTimer(Math.floor((Date.now() - videoCallStartTime.getTime()) / 1000)) : '00:00';
    setIsVideoCallActive(false);
    setVideoCallStartTime(null);
    Alert.alert(
      'Video Call Ended',
      `Consultation call with ${patientProfile.name} has ended.\n\nTotal duration: ${callDuration}`,
      [{ text: 'OK' }]
    );
  }, [isVideoCallActive, videoCallStartTime, patientProfile.name]);

 const handleApprove = useCallback(() => {
    setAppointmentStatus('Approved');
    updateReferralState('Approved');
    setIsRejecting(false);
    Alert.alert('Consultation request approved', 'The appointment is now approved.');
  }, [updateReferralState]);

  const handleReject = useCallback(() => {
    if (!isRejecting) {
      setIsRejecting(true);
      return;
    }
    const reason = sanitizeInput(rejectionReason);
    if (!reason.trim()) {
      Alert.alert('Rejection reason required', 'Please provide a reason before rejecting.');
      return;
    }
    setAppointmentStatus('Cancelled');
    updateReferralState('Cancelled', { rejectionNote: reason.trim() });
    setIsRejecting(false);
    Alert.alert('Consultation request rejected', 'The appointment has been marked as cancelled.');
  }, [isRejecting, rejectionReason, updateReferralState]);

  const handleSubmitSpecialistResult = useCallback(async () => {
    if (appointmentStatus !== 'Approved') {
      Alert.alert(
        'Action unavailable',
        'Submit Specialist Consultation Result is available only for approved appointments.'
      );
      return;
    }
    const normalizedSoap = normalizeSoapNotes(soapDraft);
    const validation = validateSoapNotes(normalizedSoap);
    if (!validation.isValid) {
      setError(formatValidationErrors(validation.errors));
      return;
    }
    const payload = {
      subjective: sanitizeInput(normalizedSoap.subjective),
      objective: sanitizeInput(normalizedSoap.objective),
      assessment: sanitizeInput(normalizedSoap.assessment),
      plan: sanitizeInput(normalizedSoap.plan),
    };
    const completionPayload = {
      specialistNotes: {
        ...(referral.specialistNotes || {}),
        soap: payload,
        clinicalFindings: payload.objective,
        specializedAssessment: payload.assessment,
        treatmentPlan: payload.plan,
        advancedDiagnosis: payload.assessment,
        diagnosticPlan: payload.plan,
      },
      diagnosis: payload.assessment,
      recommendations: payload.plan,
      referralFeedback: payload.plan,
      specialistFinalNotes: {
        specialistClinicalFindings: payload.objective,
        specializedDiagnosis: payload.assessment,
        recommendationsToReferrer: payload.plan,
      },
    };

    try {
      setError('');
      setIsSubmittingCompletion(true);
      if (typeof onSubmitSpecialistConsultationResult === 'function') {
        await onSubmitSpecialistConsultationResult(referral.id, completionPayload);
      } else {
        updateReferralState('Completed', completionPayload);
      }
      setAppointmentStatus('Completed');
      Alert.alert(
        'Specialist consultation result submitted',
        'Specialist appointment status has been updated to Completed.'
      );
    } catch (submissionError) {
      const message =
        submissionError?.message || 'Unable to submit specialist consultation result. Please try again.';
      setError(message);
      Alert.alert('Submission failed', message);
    } finally {
      setIsSubmittingCompletion(false);
    }
  }, [appointmentStatus, onSubmitSpecialistConsultationResult, referral.id, referral.specialistNotes, soapDraft, updateReferralState]);

  const patientInitials = patientProfile.name ? patientProfile.name.split(' ').map((part) => part[0]).join('').toUpperCase().slice(0, 2) : '??';

  const reviewSoap = () => {
    setError('');
    if (!soapDraft.subjective?.trim() || !soapDraft.objective?.trim() || !soapDraft.assessment?.trim() || !soapDraft.plan?.trim()) {
      setError('Please fill in all SOAP note fields (Subjective, Objective, Assessment, and Plan).');
      return;
    }
    const validation = validateSoapNotes(soapDraft);
    if (!validation.isValid) {
      setError(formatValidationErrors(validation.errors));
      return;
    }
    setIsEditingSoap(false);
  };

  const confirmSoap = () => {
    setSoapDraft({
      subjective: sanitizeInput(soapDraft.subjective),
      objective: sanitizeInput(soapDraft.objective),
      assessment: sanitizeInput(soapDraft.assessment),
      plan: sanitizeInput(soapDraft.plan),
    });
    Alert.alert('Consultation notes saved', 'The updated notes have been saved.');
  };

  const reviewPrescription = () => {
    setError('');
    if (prescriptionDrafts.length === 0) {
      setError('Please add at least one medication');
      return;
    }
    const invalid = prescriptionDrafts.map((med, index) => ({ med, index, validation: validateMedication(med) })).find((item) => !item.validation.isValid);
    if (invalid) {
      setError(`Medication #${invalid.index + 1}: ${formatValidationErrors(invalid.validation.errors)}`);
      return;
    }
    setIsEditingPrescription(false);
  };

  const confirmPrescription = () => {
    setPrescriptionDrafts((currentDrafts) => currentDrafts.map((med) => ({
      ...med,
      medicationName: sanitizeInput(med.medicationName),
      dosage: sanitizeInput(med.dosage),
      frequency: sanitizeInput(med.frequency),
      duration: sanitizeInput(med.duration),
      instructions: sanitizeInput(med.instructions || ''),
    })));
    Alert.alert('Prescription saved', 'The prescription changes have been saved.');
  };

  const addMedication = () => {
    setPrescriptionDrafts((current) => [...current, { id: `rx-${Date.now()}`, medicationName: '', dosage: '', frequency: '', duration: '', instructions: '' }]);
    setIsEditingPrescription(true);
  };

  const updateMedication = (medicationId, patch) => setPrescriptionDrafts((current) => current.map((med) => (med.id === medicationId ? { ...med, ...patch } : med)));
  const confirmDeleteMedication = () => {
    setPrescriptionDrafts((current) => current.filter((med) => med.id !== medicationToDelete));
    setShowDeleteConfirmation(false);
    setMedicationToDelete(null);
  };

  const toggleLabRequest = (testName) => {
    setLabRequests((current) => current.some((lab) => lab.testName === testName) ? current.filter((lab) => lab.testName !== testName) : [...current, makeLabRequest(testName)]);
  };

  const addCustomLabRequest = () => {
    const testName = sanitizeInput(customLabTestName);
    const validation = validateLabRequest({ testName, urgency: 'Routine', notes: '' });
    if (!validation.isValid) {
      Alert.alert('Invalid laboratory request', formatValidationErrors(validation.errors));
      return;
    }
    if (labRequests.some((lab) => lab.testName.toLowerCase() === testName.toLowerCase())) {
      Alert.alert('Already added', `${testName} is already in the laboratory requests.`);
      return;
    }
    setLabRequests((current) => [...current, makeLabRequest(testName)]);
    setCustomLabTestName('');
  };

  const confirmLabInstructions = () => {
    const sanitized = sanitizeInput(labInstructionsDraft);
    const validation = validateTextField(sanitized, 'Additional instructions', 0, 1000);
    if (!validation.isValid) {
      setError(validation.error);
      return;
    }
    labInputRef.current?.blur();
    setLabInstructionsDraft(sanitized);
    setIsEditingLabInstructions(false);
    Alert.alert('Laboratory instructions saved', 'The additional instructions have been saved.');
  };

  const updateCertificate = (patch) => setCertificateDraft((current) => ({ ...current, ...patch, patientName: patientProfile.name }));

  const confirmCertificate = () => {
    const diagnosis = sanitizeInput(certificateDraft.diagnosis);
    const restDays = sanitizeInput(String(certificateDraft.restDays || ''));
    const notes = sanitizeInput(certificateDraft.notes || '');
    const validations = [validateRequired(diagnosis, 'Diagnosis', 200), validateRequired(restDays, 'Recommended rest days', 3), validateNumber(restDays, 'Recommended rest days', 0, 365), validateRequired(notes, 'Doctor notes', 500)];
    const failed = validations.find((item) => !item.isValid);
    if (failed) {
      setError(failed.error);
      return;
    }
    setCertificateDraft((current) => ({ ...current, diagnosis, restDays, notes, patientName: patientProfile.name }));
    setIsEditingCertificate(false);
    Alert.alert('Medical certificate saved', 'The certificate changes have been saved.');
  };

  const sendMessage = (text) => {
    const sanitized = sanitizeInput(text);
    const validation = validateTextField(sanitized, 'Message', 1, 2000);
    if (!validation.isValid) {
      setError(validation.error);
      return;
    }
    setMessages((current) => [...current, { id: `msg-${Date.now()}`, type: 'doctor', text: sanitized, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
  };

const renderRequest = () => (
    <SectionCard title="Consultation Request" subtitle="Approve or reject assigned patient requests">
      <View style={styles.requestSummary}>
        <View style={styles.requestSummaryTop}>
          <Text style={styles.requestTitle}>Current request status</Text>
          <StatusBadge status={appointmentStatus || 'Pending'} compact />
        </View>
        <Text style={styles.paragraph}>
          {appointmentStatus === 'Approved' ? 'Approved for active doctor consultation.' : (patientProfile.requestDecisionNote || 'Awaiting specialist decision.')}
        </Text>
      </View>
      <View style={styles.requestActions}>
        <ActionButton title="Approve Request" onPress={handleApprove} tone={appointmentStatus === 'Approved' ? 'ghost' : 'success'} disabled={appointmentStatus === 'Approved'} style={styles.requestButton} />
        <ActionButton title="Reject Request" onPress={handleReject} tone="danger" style={styles.requestButton} />
      </View>
      {isRejecting && (
        <FormTextInput label="Rejection Reason" placeholder="Required when rejecting a consultation request" value={rejectionReason} onChangeText={setRejectionReason} multiline maxLength={500} />
      )}
      <Text style={styles.helperText}>Approving moves the patient to In Consultation. Rejecting marks the request for queue review.</Text>
    </SectionCard>
  );

  const renderTriage = () => (
    <SectionCard title="Triage Notes From Nurse" subtitle={`Triaged at ${patientProfile.triagedTime}`}>
      <Text style={styles.groupTitle}>Patient Submitted Concern</Text>
      <Text style={styles.paragraph}>{patientProfile.complaint}</Text>
      <Text style={styles.groupTitle}>Original Complaint</Text>
      <Text style={styles.paragraph}>{patientProfile.complaint}</Text>
      <Text style={styles.groupTitle}>Vital Signs</Text>
      <View style={styles.detailGrid}>{triageVitalSigns.map((item) => <Detail key={item.label} label={item.label} value={item.value} />)}</View>
      <Text style={styles.groupTitle}>Nurse Notes</Text>
      <Text style={styles.paragraph}>{patientProfile.nurseNotes}</Text>
    </SectionCard>
  );

  const renderRecords = () => {
    const h = completeMedicalHistory;
    const activeDiseases = Array.isArray(h.activeDiseases) && h.activeDiseases.length ? h.activeDiseases : defaultActiveDiseases;
    const allergies = Array.isArray(h.allergies) ? h.allergies : [];
    const currentMedications = Array.isArray(h.currentMedications) && h.currentMedications.length ? h.currentMedications : patientProfile.prescriptions.map((m) => [m.medicationName, m.dosage, m.frequency].filter(Boolean).join(' - '));
    const social = h.socialHistory || {};
    return (
      <SectionCard title="Complete Medical History" subtitle="Nurse station patient profile">
        <View style={styles.completeHistoryCard}>
          <View style={styles.completeHistoryHeader}><Text style={styles.completeHistoryTitle}>Medical History</Text></View>
          <View style={styles.historySection}><Text style={styles.historySectionTitle}>Active Diseases</Text><View style={styles.historyChipGrid}>{activeDiseases.map((d) => <HistoryChip key={d} label={d} />)}</View></View>
          <View style={[styles.historySection, styles.allergySection]}><Text style={[styles.historySectionTitle, styles.allergyTitle]}>Allergies (Auto-saves to Patient Profile)</Text><View style={styles.historyChipGrid}>{allergies.length ? allergies.map((a) => <HistoryChip key={a} label={a} tone="danger" />) : <Text style={styles.historyEmptyText}>No allergies recorded.</Text>}</View></View>
          <HistoryTextBlock label="Past Diseases" value={h.pastDiseases} placeholder="List past diseases, conditions, or illnesses..." />
          <HistoryTextBlock label="Family History" value={h.familyHistory} placeholder="Family medical history (parents, siblings, etc.)..." />
          <View style={styles.socialHistoryGrid}><HistoryTextBlock label="Smoking" value={social.smoking} placeholder="e.g., Non-smoker, 10/day" compact /><HistoryTextBlock label="Drinking" value={social.drinking} placeholder="e.g., Occasional, Daily" compact /></View>
          <HistoryTextBlock label="Lifestyle Notes" value={social.lifestyleNotes} placeholder="Diet, exercise, occupation, stress factors..." />
          <HistoryTextBlock label="Surgeries" value={h.surgeries} placeholder="List previous surgeries with dates if available..." />
          <View style={styles.historySection}><Text style={styles.historySectionTitle}>Current Medications</Text><View style={styles.historyChipGrid}>{currentMedications.length ? currentMedications.map((m) => <HistoryChip key={m} label={m} />) : <Text style={styles.historyEmptyText}>No current medications recorded.</Text>}</View></View>
        </View>
      </SectionCard>
    );
  };

  const renderSoap = () => (
    <SectionCard title="Specialist Consultation Result (SOAP)" subtitle="Document the specialist consultation result using SOAP.">
      {isEditingSoap ? (
        <View>
          <SOAPInput label="Subjective" value={soapDraft.subjective} onChangeText={(value) => setSoapDraft((current) => ({ ...current, subjective: value }))} placeholder="Patient's reported symptoms and history..." />
          <SOAPInput label="Objective" value={soapDraft.objective} onChangeText={(value) => setSoapDraft((current) => ({ ...current, objective: value }))} placeholder="Clinical findings, vital signs, examination results..." />
          <SOAPInput label="Assessment" value={soapDraft.assessment} onChangeText={(value) => setSoapDraft((current) => ({ ...current, assessment: value }))} placeholder="Diagnosis and clinical impression..." />
          <SOAPInput label="Plan" value={soapDraft.plan} onChangeText={(value) => setSoapDraft((current) => ({ ...current, plan: value }))} placeholder="Treatment plan, medications, follow-up..." />
        </View>
      ) : null}
      {!isEditingSoap ? (
        <View style={styles.documentPreviewCard}>
          <View style={styles.documentHeader}><Text style={styles.documentKicker}>Official Documentation</Text><Text style={styles.documentTitle}>SOAP Notes</Text></View>
          <View style={styles.documentBody}>
            <View style={styles.documentSection}><Text style={styles.documentSectionLabel}>Subjective</Text><Text style={styles.documentSectionText}>{soapDraft.subjective}</Text></View>
            <View style={styles.documentSection}><Text style={styles.documentSectionLabel}>Objective</Text><Text style={styles.documentSectionText}>{soapDraft.objective}</Text></View>
            <View style={styles.documentSection}><Text style={styles.documentSectionLabel}>Assessment</Text><Text style={styles.documentSectionText}>{soapDraft.assessment}</Text></View>
            <View style={styles.documentSection}><Text style={styles.documentSectionLabel}>Plan</Text><Text style={styles.documentSectionText}>{soapDraft.plan}</Text></View>
          </View>
        </View>
      ) : null}
      {isEditingSoap ? <ActionButton title="Review Specialist Result" onPress={reviewSoap} tone="primary" style={styles.marginTopAction} /> : <View style={styles.certificateButtonGroup}><ActionButton title="Edit Details" onPress={() => setIsEditingSoap(true)} tone="ghost" style={styles.certificateHalfButton} /><ActionButton title="Confirm Specialist Result" onPress={confirmSoap} tone="success" disabled={!isSoapDirty} style={styles.certificateHalfButton} /></View>}
    </SectionCard>
  );

  const renderHistory = () => (
    <SectionCard title="Consultation History" subtitle="Past consultations, treatments and record summaries">
      {consultationHistory.length === 0 ? <EmptyState title="No consultation history yet" subtitle="Past consultations will appear here." /> : consultationHistory.map((history) => <View key={history.id} style={styles.historyCard}><Text style={styles.historyDate}>{history.date}</Text><Text style={styles.historyDiagnosis}>{history.diagnosis}</Text><Text style={styles.historyMeta}>{history.doctor} - {history.department}</Text><Text style={styles.historySummary}>{history.summary}</Text></View>)}
    </SectionCard>
  );

  const renderPrescription = () => (
    <View style={styles.prescriptionScreen}>
      <View style={styles.prescriptionHeader}>
        <View style={styles.prescriptionTitleGroup}><Text style={styles.prescriptionTitle}>Prescription</Text><Text style={styles.prescriptionSubtitle}>Add medications for the patient</Text></View>
        <TouchableOpacity activeOpacity={0.82} onPress={addMedication} style={styles.addMedicationButton}><Text style={styles.addMedicationPlus}>+</Text><Text style={styles.addMedicationText}>Add Medication</Text></TouchableOpacity>
      </View>
      {prescriptionDrafts.length === 0 ? (
        <EmptyState title="No medications prescribed yet" subtitle="Click Add Medication to start" />
      ) : isEditingPrescription ? (
        prescriptionDrafts.map((medication, index) => (
          <View key={medication.id} style={styles.medicationFormCard}>
            <View style={styles.medicationFormHeader}><Text style={styles.medicationFormTitle}>Medication #{index + 1}</Text><TouchableOpacity activeOpacity={0.78} onPress={() => { setMedicationToDelete(medication.id); setShowDeleteConfirmation(true); }} style={styles.medicationRemoveButton}><Text style={styles.prescriptionReviewTitle}>×</Text></TouchableOpacity></View>
            <TextInput value={medication.medicationName || ''} onChangeText={(value) => updateMedication(medication.id, { medicationName: value })} placeholder="Medication Name" placeholderTextColor="#64748b" style={styles.medicationInput} />
            <View style={styles.medicationInlineRow}><TextInput value={medication.dosage || ''} onChangeText={(value) => updateMedication(medication.id, { dosage: value })} placeholder="Dosage" placeholderTextColor="#64748b" style={[styles.medicationInput, styles.medicationHalfField]} /><TextInput value={medication.frequency || ''} onChangeText={(value) => updateMedication(medication.id, { frequency: value })} placeholder="Frequency" placeholderTextColor="#64748b" style={[styles.medicationInput, styles.medicationHalfField]} /></View>
            <TextInput value={medication.duration || ''} onChangeText={(value) => updateMedication(medication.id, { duration: value })} placeholder="Duration" placeholderTextColor="#64748b" style={styles.medicationInput} />
            <TextInput value={medication.instructions || ''} onChangeText={(value) => updateMedication(medication.id, { instructions: value })} placeholder="Special Instructions" placeholderTextColor="#64748b" style={styles.medicationInput} />
          </View>
        ))
      ) : (
        <View style={styles.prescriptionReviewContainer}>{prescriptionDrafts.map((med, index) => <View key={med.id} style={styles.prescriptionReviewCard}><Text style={styles.prescriptionReviewTitle}>#{index + 1}: {med.medicationName}</Text><Text style={styles.prescriptionReviewDetail}><Text style={{ fontWeight: 'bold' }}>Dosage:</Text> {med.dosage}</Text><Text style={styles.prescriptionReviewDetail}><Text style={{ fontWeight: 'bold' }}>Frequency:</Text> {med.frequency}</Text><Text style={styles.prescriptionReviewDetail}><Text style={{ fontWeight: 'bold' }}>Duration:</Text> {med.duration}</Text></View>)}</View>
      )}
      {prescriptionDrafts.length > 0 && isEditingPrescription ? <ActionButton title="Review Prescriptions" onPress={reviewPrescription} tone="primary" style={styles.marginTopAction} /> : prescriptionDrafts.length > 0 ? <View style={styles.certificateButtonGroup}><ActionButton title="Edit Details" onPress={() => setIsEditingPrescription(true)} tone="ghost" style={styles.certificateHalfButton} /><ActionButton title="Confirm Prescriptions" onPress={confirmPrescription} tone="success" disabled={!isPrescriptionDirty} style={styles.certificateHalfButton} /></View> : null}
    </View>
  );

  const renderLabs = () => {
    const selectedLabNames = new Set(labRequests.map((lab) => lab.testName));
    return (
      <View style={styles.labRequestScreen}>
        <View style={styles.labIntro}><Text style={styles.labPageTitle}>Laboratory Requests</Text><Text style={styles.labPageSubtitle}>Select tests to be performed</Text></View>
        <View style={styles.labPanel}><Text style={styles.labPanelTitle}>Common Laboratory Tests</Text><View style={styles.labTestsGrid}>{labTestColumns.map((column, columnIndex) => <View key={`lab-column-${columnIndex}`} style={styles.labTestsColumn}>{column.map((testName) => <TouchableOpacity key={testName} activeOpacity={0.82} onPress={() => toggleLabRequest(testName)} style={styles.labTestOption}><View style={[styles.labCheckbox, selectedLabNames.has(testName) && styles.labCheckboxSelected]}>{selectedLabNames.has(testName) ? <Text style={styles.labCheckText}>✓</Text> : null}</View><Text style={styles.labOptionLabel}>{testName}</Text></TouchableOpacity>)}</View>)}</View></View>
        <View style={styles.labPanel}><Text style={styles.labPanelTitle}>Add Custom Test</Text><View style={styles.customTestRow}><TextInput value={customLabTestName} onChangeText={setCustomLabTestName} placeholder="Enter custom test name" placeholderTextColor="#94a3b8" maxLength={200} onSubmitEditing={addCustomLabRequest} style={styles.customTestInput} /><TouchableOpacity activeOpacity={0.82} onPress={addCustomLabRequest} style={styles.customTestButton}><Text style={styles.customTestButtonText}>+ Add</Text></TouchableOpacity></View></View>
        {labRequests.length > 0 ? <View style={styles.labPanel}><Text style={styles.labPanelTitle}>Selected Tests</Text><View style={styles.selectedTestsList}>{labRequests.map((lab) => <View key={lab.id} style={styles.selectedTestRow}><Text style={styles.selectedTestName}>{lab.testName}</Text><TouchableOpacity activeOpacity={0.78} onPress={() => setLabRequests((current) => current.filter((item) => item.testName !== lab.testName))} style={styles.selectedTestRemove}><Text style={styles.removeText}>×</Text></TouchableOpacity></View>)}</View></View> : null}
        <View style={styles.labPanel}><Text style={styles.labPanelTitle}>Additional Instructions</Text><TextInput ref={labInputRef} value={labInstructionsDraft} onChangeText={setLabInstructionsDraft} placeholder="Enter laboratory instructions..." placeholderTextColor="#94a3b8" maxLength={1000} multiline textAlignVertical="top" style={styles.labInstructionsInput} /><View style={styles.labInstructionsActions}><ActionButton title="Edit" onPress={() => setIsEditingLabInstructions(true)} tone="ghost" style={styles.labInstructionsButton} /><ActionButton title="Confirm" onPress={confirmLabInstructions} tone="success" disabled={!isEditingLabInstructions || !isLabInstructionsDirty} style={styles.labInstructionsButton} /></View></View>
      </View>
    );
  };

  const renderCertificate = () => (
    <SectionCard title="Medical Certificate" subtitle="Prepare a printable patient certificate">
      {isEditingCertificate ? <View><FieldInput label="Patient Name" value={patientProfile.name} editable={false} placeholder="" /><FieldInput label="Diagnosis" value={certificateDraft.diagnosis} onChangeText={(value) => updateCertificate({ diagnosis: value })} placeholder="Enter diagnosis" maxLength={200} /><FieldInput label="Recommended Rest Days" value={certificateDraft.restDays} onChangeText={(value) => updateCertificate({ restDays: value })} placeholder="Example: 2" keyboardType="number-pad" maxLength={3} /><FieldInput label="Doctor Notes" value={certificateDraft.notes} onChangeText={(value) => updateCertificate({ notes: value })} placeholder="Add advice, work restrictions, or follow-up notes" multiline maxLength={500} /></View> : null}
      {!isEditingCertificate ? <View style={styles.documentPreviewCard}><View style={styles.documentHeader}><Text style={styles.documentKicker}>Official Documentation</Text><Text style={styles.documentTitle}>Medical Certificate</Text></View><View style={styles.documentBody}><View style={styles.documentSection}><Text style={styles.documentSectionLabel}>Patient Name</Text><Text style={styles.documentSectionText}>{patientProfile.name}</Text></View><View style={styles.documentSection}><Text style={styles.documentSectionLabel}>Diagnosis</Text><Text style={styles.documentSectionText}>{certificateDraft.diagnosis || 'Pending diagnosis'}</Text></View><View style={styles.documentSection}><Text style={styles.documentSectionLabel}>Recommended Rest Days</Text><Text style={styles.documentSectionText}>{certificateDraft.restDays ? `${certificateDraft.restDays} Days` : 'Not set'}</Text></View><View style={styles.documentSection}><Text style={styles.documentSectionLabel}>Doctor Notes</Text><Text style={styles.documentSectionText}>{certificateDraft.notes || 'None'}</Text></View></View></View> : null}
      {isEditingCertificate ? <ActionButton title="Review Certificate" onPress={() => setIsEditingCertificate(false)} tone="primary" style={styles.marginTopAction} /> : <View style={styles.certificateButtonGroup}><ActionButton title="Edit Details" onPress={() => setIsEditingCertificate(true)} tone="ghost" style={styles.certificateHalfButton} /><ActionButton title="Generate Medical Certificate" onPress={confirmCertificate} tone="success" disabled={!isCertificateDirty} style={styles.certificateHalfButton} /></View>}
    </SectionCard>
  );

  const renderChat = () => (
    <SectionCard title="Patient Communication" subtitle={`Started consultation with ${patientProfile.name}`} style={styles.chatSectionCard}>
      <View style={styles.chatSectionWrapper}><ChatBox messages={messages} onSend={sendMessage} patient={patientProfile} onComposerFocus={() => scrollRef.current?.scrollToEnd({ animated: true })} onComposerBlur={() => {}} /></View>
    </SectionCard>
  );

  const renderActiveSegment = () => {
    if (activeSegment === 'request') return renderRequest();
    if (activeSegment === 'triage') return renderTriage();
    if (activeSegment === 'records') return renderRecords();
    if (activeSegment === 'soap') return renderSoap();
    if (activeSegment === 'history') return renderHistory();
    if (activeSegment === 'prescription') return renderPrescription();
    if (activeSegment === 'labs') return renderLabs();
    if (activeSegment === 'certificate') return renderCertificate();
    if (activeSegment === 'chat') return renderChat();
    return <PatientInfoCard patient={patientProfile} />;
  };

  const patientMeta = `${formatAgeLabel(patientProfile.age)} · ${patientProfile.gender || 'Not specified'} · ${patientProfile.queueNumber || referral.referralNumber || referral.id || 'N/A'}`;

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}>
      <Header doctor={specialist} eyebrow="Specialist Consultation" />
      <ScrollView ref={scrollRef} style={styles.pageScrollView} contentContainerStyle={[styles.pageContent, styles.pageContentGrow]} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
        <View style={styles.patientHeader}>
          <View style={styles.patientTopRow}>
            <View style={styles.patientAvatar}><Text style={styles.patientAvatarText}>{patientInitials}</Text></View>
            <View style={styles.patientMain}><Text style={styles.patientName}>{patientProfile.name}</Text><View style={styles.metaRow}><Text style={styles.patientMeta}>{patientProfile.specialty}</Text><Text style={styles.metaDot}>-</Text><Text style={styles.patientMeta}>{patientProfile.consultationType}</Text></View><Text style={styles.patientMeta}>{patientMeta}</Text></View>
            <StatusBadge status={appointmentStatus} compact />
          </View>
          <View style={styles.requestBadgeRow}><Text style={styles.requestBadgeLabel}>Request</Text><StatusBadge status={patientProfile.consultationRequestStatus || 'Pending'} compact /></View>
          <View style={styles.consultInfoRow}><View style={styles.timerCard}><Text style={styles.timerLabel}>Duration</Text><Text style={styles.timerValue}>{formatTimer(elapsedSeconds)}</Text></View><View style={[styles.videoPill, isVideoCallActive && styles.videoPillActive]}><Text style={[styles.videoPillText, isVideoCallActive && styles.videoPillTextActive]}>{isVideoCallActive ? '● In Call' : 'Video Ready'}</Text></View></View>
          <View style={styles.headerActions}><ActionButton title={isVideoCallActive ? 'End Video Call' : 'Start Video Call'} onPress={isVideoCallActive ? handleEndVideoCall : handleStartVideoCall} tone={isVideoCallActive ? 'danger' : 'default'} style={styles.headerActionButton} /><ActionButton title={isSubmittingCompletion ? 'Submitting Specialist Result...' : 'Submit Specialist Consultation Result'} onPress={handleSubmitSpecialistResult} tone="success" disabled={appointmentStatus !== 'Approved' || isSubmittingCompletion} style={styles.headerActionButton} /></View>
        </View>
        <View style={styles.tabsShell}><TopSegmentTabs tabs={segmentTabs} activeTab={activeSegment} onChange={setActiveSegment} /></View>
        <View style={styles.content}>{renderActiveSegment()}</View>
      </ScrollView>
      {error ? <View style={styles.errorAlertContainer}><ErrorAlert message={error} onDismiss={() => setError('')} /></View> : null}
      <ConfirmationDialog visible={showDeleteConfirmation} title="Delete Medication?" message="Are you sure you want to remove this medication? This action cannot be undone." confirmText="Delete" cancelText="Cancel" isDangerous onConfirm={confirmDeleteMedication} onCancel={() => { setShowDeleteConfirmation(false); setMedicationToDelete(null); }} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f5f7fb' },
  errorAlertContainer: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8, backgroundColor: '#ffffff', borderTopWidth: 1, borderTopColor: '#e6edf5' },
  pageContent: { paddingBottom: 24 },
  pageContentGrow: { flexGrow: 1 },
  pageScrollView: { flex: 1 },
  patientHeader: { backgroundColor: '#ffffff', borderBottomWidth: 1, borderBottomColor: '#e6edf5', paddingHorizontal: 18, paddingTop: 16, paddingBottom: 16, zIndex: 3, boxShadow: '0 8px 24px rgba(15, 23, 42, 0.06)' },
  patientTopRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  patientAvatar: { height: 50, width: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center', backgroundColor: '#2563eb', borderWidth: 1, borderColor: '#1d4ed8' },
  patientAvatarText: { color: '#ffffff', fontSize: 18, fontWeight: '900' },
  patientMain: { flex: 1 },
  patientName: { color: '#0f172a', fontSize: 19, fontWeight: '900' },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  patientMeta: { color: '#64748b', fontSize: 13, fontWeight: '700' },
  metaDot: { color: '#94a3b8', fontSize: 13 },
  requestBadgeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 },
  requestBadgeLabel: { color: '#64748b', fontSize: 12, fontWeight: '900', textTransform: 'uppercase' },
  consultInfoRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14 },
  timerCard: { minWidth: 104, borderRadius: 16, borderWidth: 1, borderColor: '#dbeafe', backgroundColor: '#eff6ff', paddingHorizontal: 12, paddingVertical: 9 },
  timerLabel: { color: '#64748b', fontSize: 11, fontWeight: '800' },
  timerValue: { color: '#0f172a', fontSize: 17, fontWeight: '900', marginTop: 2 },
  videoPill: { borderRadius: 999, backgroundColor: '#eff6ff', paddingHorizontal: 12, paddingVertical: 8 },
  videoPillText: { color: '#1d4ed8', fontSize: 12, fontWeight: '900' },
  videoPillActive: { backgroundColor: '#dcfce7', borderWidth: 1, borderColor: '#22c55e' },
  videoPillTextActive: { color: '#16a34a', fontSize: 12, fontWeight: '900' },
  headerActions: { flexDirection: 'row', gap: 10, marginTop: 14 },
  headerActionButton: { flex: 1 },
  tabsShell: { backgroundColor: '#f5f7fb', borderBottomWidth: 1, borderBottomColor: '#e6edf5' },
  content: { padding: 18, paddingBottom: 0 },
  chatSectionCard: { flex: 1, minHeight: 460 },
  chatSectionWrapper: { flex: 1, minHeight: 420 },
  groupTitle: { color: '#0f172a', fontSize: 14, fontWeight: '900', marginTop: 8, marginBottom: 8 },
  paragraph: { color: '#334155', fontSize: 14, lineHeight: 21, marginBottom: 10 },
  requestSummary: { borderRadius: 18, borderWidth: 1, borderColor: '#dbeafe', backgroundColor: '#eff6ff', padding: 14, marginBottom: 12 },
  requestSummaryTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 8 },
  requestTitle: { color: '#0f172a', fontSize: 15, fontWeight: '900' },
  requestActions: { flexDirection: 'row', gap: 10 },
  requestButton: { flex: 1 },
  helperText: { color: '#64748b', fontSize: 12, lineHeight: 18, marginTop: 12 },
  detailGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 10 },
  detailBox: { width: '47%', flexGrow: 1, borderRadius: 16, backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e6edf5', padding: 12 },
  detailLabel: { color: '#64748b', fontSize: 11, fontWeight: '800', textTransform: 'uppercase' },
  detailValue: { color: '#0f172a', fontSize: 14, fontWeight: '900', marginTop: 5 },
  marginTopAction: { marginTop: 18 },
  prescriptionScreen: { gap: 14 },
  prescriptionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 },
  prescriptionTitleGroup: { flex: 1, minWidth: 180 },
  prescriptionTitle: { color: '#0f172a', fontSize: 18, fontWeight: '900' },
  prescriptionSubtitle: { color: '#334155', fontSize: 13, lineHeight: 18, marginTop: 3 },
  addMedicationButton: { minHeight: 38, borderRadius: 8, backgroundColor: '#030712', borderWidth: 1, borderColor: '#030712', paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  addMedicationPlus: { color: '#ffffff', fontSize: 18, lineHeight: 20, fontWeight: '500' },
  addMedicationText: { color: '#ffffff', fontSize: 13, fontWeight: '900' },
  medicationFormCard: { borderRadius: 16, borderWidth: 1, borderColor: '#e2e8f0', backgroundColor: '#ffffff', paddingHorizontal: 14, paddingTop: 14, paddingBottom: 16, gap: 10 },
  medicationFormHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  medicationFormTitle: { color: '#1d4ed8', fontSize: 14, fontWeight: '900' },
  medicationRemoveButton: { height: 32, width: 32, alignItems: 'center', justifyContent: 'center' },
  medicationInput: { minHeight: 40, borderRadius: 8, backgroundColor: '#f1f1f4', paddingHorizontal: 12, color: '#0f172a', fontSize: 13, marginBottom: 8 },
  medicationInlineRow: { flexDirection: 'row', gap: 8 },
  medicationHalfField: { flex: 1 },
  prescriptionReviewContainer: { gap: 12 },
  prescriptionReviewCard: { borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0', backgroundColor: '#f8fafc', padding: 14 },
  prescriptionReviewTitle: { color: '#1d4ed8', fontSize: 16, fontWeight: '900', marginBottom: 8 },
  prescriptionReviewDetail: { color: '#334155', fontSize: 14, lineHeight: 22 },
  certificateButtonGroup: { flexDirection: 'row', gap: 10, marginTop: 28 },
  certificateHalfButton: { flex: 1 },
  documentPreviewCard: { borderRadius: 16, borderWidth: 1, borderColor: '#e2e8f0', backgroundColor: '#ffffff', overflow: 'hidden' },
  documentHeader: { backgroundColor: '#f8fafc', paddingHorizontal: 18, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  documentKicker: { color: '#2563eb', fontSize: 11, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  documentTitle: { color: '#0f172a', fontSize: 18, fontWeight: '900' },
  documentBody: { padding: 18, gap: 16 },
  documentSection: { gap: 4 },
  documentSectionLabel: { color: '#64748b', fontSize: 12, fontWeight: '800', textTransform: 'uppercase' },
  documentSectionText: { color: '#0f172a', fontSize: 15, lineHeight: 22 },
  historyCard: { padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#e2e8f0', backgroundColor: '#ffffff', marginBottom: 12 },
  historyDate: { color: '#64748b', fontSize: 12, fontWeight: '800', marginBottom: 4 },
  historyDiagnosis: { color: '#0f172a', fontSize: 16, fontWeight: '900', marginBottom: 2 },
  historyMeta: { color: '#2563eb', fontSize: 13, fontWeight: '700', marginBottom: 10 },
  historySummary: { color: '#334155', fontSize: 14, lineHeight: 22 },
  completeHistoryCard: { borderRadius: 8, borderWidth: 1, borderColor: '#d9dee7', backgroundColor: '#ffffff', overflow: 'hidden' },
  completeHistoryHeader: { minHeight: 52, borderBottomWidth: 1, borderBottomColor: '#e5e7eb', flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14 },
  completeHistoryTitle: { color: '#0f172a', fontSize: 14, fontWeight: '900' },
  historySection: { paddingHorizontal: 14, paddingTop: 12, paddingBottom: 14 },
  historySectionTitle: { color: '#111827', fontSize: 12, fontWeight: '900', marginBottom: 8 },
  historyChipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  historyChip: { minHeight: 22, borderRadius: 6, borderWidth: 1, borderColor: '#d1d5db', backgroundColor: '#ffffff', paddingHorizontal: 8, alignItems: 'center', justifyContent: 'center' },
  historyChipDanger: { borderColor: '#dc2626', backgroundColor: '#dc2626' },
  historyChipText: { color: '#111827', fontSize: 10, fontWeight: '800' },
  historyChipTextDanger: { color: '#ffffff' },
  allergySection: { borderRadius: 8, borderWidth: 1, borderColor: '#fca5a5', backgroundColor: '#fff1f2', marginHorizontal: 14, marginTop: 14, padding: 12 },
  allergyTitle: { color: '#dc2626' },
  historyField: { paddingHorizontal: 14, paddingTop: 12 },
  historyFieldCompact: { flex: 1, paddingHorizontal: 0 },
  historyFieldLabel: { color: '#111827', fontSize: 12, fontWeight: '800', marginBottom: 6 },
  historyFieldBox: { minHeight: 44, borderRadius: 8, backgroundColor: '#f3f4f6', paddingHorizontal: 12, paddingVertical: 10 },
  historyFieldText: { color: '#334155', fontSize: 12, lineHeight: 17 },
  historyPlaceholderText: { color: '#6b7280' },
  socialHistoryGrid: { flexDirection: 'row', gap: 10, paddingHorizontal: 14, paddingTop: 12 },
  historyEmptyText: { color: '#64748b', fontSize: 12, lineHeight: 17 },
  labRequestScreen: { gap: 22 },
  labIntro: { gap: 4 },
  labPageTitle: { color: '#0f172a', fontSize: 18, fontWeight: '900' },
  labPageSubtitle: { color: '#334155', fontSize: 13, lineHeight: 18 },
  labPanel: { borderRadius: 16, borderWidth: 1, borderColor: '#e2e8f0', backgroundColor: '#ffffff', padding: 14, gap: 16 },
  labPanelTitle: { color: '#0f172a', fontSize: 15, fontWeight: '900' },
  labTestsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  labTestsColumn: { flex: 1, flexBasis: '46%', minWidth: 138, gap: 4 },
  labTestOption: { minHeight: 34, flexDirection: 'row', alignItems: 'flex-start', gap: 8, paddingVertical: 5 },
  labCheckbox: { height: 16, width: 16, borderRadius: 4, borderWidth: 1, borderColor: '#cbd5e1', backgroundColor: '#f8fafc', alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  labCheckboxSelected: { borderColor: '#020617', backgroundColor: '#020617' },
  labCheckText: { color: '#ffffff', fontSize: 10, fontWeight: '900' },
  labOptionLabel: { flex: 1, color: '#0f172a', fontSize: 12, lineHeight: 17 },
  customTestRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  customTestInput: { flex: 1, minHeight: 44, borderRadius: 10, borderWidth: 1, borderColor: '#e2e8f0', backgroundColor: '#ffffff', paddingHorizontal: 12, color: '#0f172a', fontSize: 13 },
  customTestButton: { minHeight: 44, borderRadius: 10, backgroundColor: '#030712', paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center' },
  customTestButtonText: { color: '#ffffff', fontSize: 13, fontWeight: '900' },
  selectedTestsList: { gap: 8 },
  selectedTestRow: { minHeight: 43, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10, borderRadius: 4, backgroundColor: '#eff6ff', paddingLeft: 8, paddingRight: 10, paddingVertical: 10 },
  selectedTestName: { flex: 1, color: '#0f172a', fontSize: 13, lineHeight: 18 },
  selectedTestRemove: { height: 32, width: 32, alignItems: 'center', justifyContent: 'center' },
  removeText: { color: '#ef4444', fontSize: 22, fontWeight: '900' },
  labInstructionsInput: { minHeight: 96, borderRadius: 10, borderWidth: 1, borderColor: '#e2e8f0', backgroundColor: '#f1f1f4', paddingHorizontal: 12, paddingVertical: 10, color: '#0f172a', fontSize: 13, lineHeight: 18 },
  labInstructionsActions: { flexDirection: 'row', gap: 10 },
  labInstructionsButton: { flex: 1 },
  infoLine: { color: '#334155', fontSize: 13, lineHeight: 19, marginBottom: 6 },
  infoLabel: { color: '#0f172a', fontWeight: '800' },
  // --- FieldInput Styles ---
  fieldWrapper: {
    marginBottom: 16,
  },
  fieldLabel: {
    color: '#0f172a',
    fontSize: 13,
    fontWeight: '900',
    marginBottom: 8,
  },
  fieldInput: {
    minHeight: 48, // Standard touch target size
    borderRadius: 8,
    backgroundColor: '#f1f1f4', // Matches the light gray container background
    paddingHorizontal: 14,
    color: '#0f172a',
    fontSize: 14,
  },
  multilineInput: {
    minHeight: 110, // Expands the box for Doctor Notes
    paddingVertical: 14,
  },
  disabledInput: {
    backgroundColor: '#e2e8f0', // Slightly darker slate to visually indicate read-only state for Patient Name
    color: '#64748b',
  },
  // -------------------------
});
