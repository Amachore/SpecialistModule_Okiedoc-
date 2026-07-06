import React, { useCallback, useEffect, useState, useMemo, useRef } from 'react';
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';

import ActionButton from '../components/ActionButton';
import ChatBox from '../components/ChatBox';
import ConfirmationDialog from '../components/ConfirmationDialog';
import EmptyState from '../components/EmptyState';
import ErrorAlert from '../components/ErrorAlert';
import FormTextInput from '../components/FormTextInput';
import Header from '../components/Header';
import PatientInfoCard from '../components/PatientInfoCard';
import SectionCard from '../components/SectionCard';
import SOAPInput from '../components/SOAPInput';
import StatusBadge from '../components/StatusBadge';
import TopSegmentTabs from '../components/TopSegmentTabs';
import {
  formatValidationErrors,
  sanitizeInput,
  validateLabRequest,
  validateMedication,
  validateNumber,
  validateRequired,
  validateSoapNotes,
  validateTextField,
} from '../utils/validationUtils';

const segmentTabs = [
  { key: 'info', label: 'Info' },
  { key: 'request', label: 'Request' },
  { key: 'triage', label: 'Triage' },
  { key: 'records', label: 'Records' },
  { key: 'soap', label: 'Notes' },
  { key: 'history', label: 'History' },
  { key: 'prescription', label: 'Prescription' },
  { key: 'labs', label: 'Lab Requests' },
  { key: 'certificate', label: 'Med Certificate' },
  { key: 'chat', label: 'Chat' },
];

const labTestColumns = [
  [
    'Complete Blood Count (CBC)',
    'Lipid Profile',
    'HbA1c',
    'Kidney Function Test (KFT)',
    'Chest X-Ray',
    'Ultrasound',
    'Hepatitis B Surface Antigen',
    'Pregnancy Test',
  ],
  [
    'Urinalysis',
    'Blood Glucose (FBS)',
    'Liver Function Test (LFT)',
    'Thyroid Function Test',
    'ECG (Electrocardiogram)',
    'COVID-19 RT-PCR',
    'Stool Examination',
  ],
];

const commonLabTests = labTestColumns.flat();

const defaultActiveDiseases = [
  'Hypertension',
  'Diabetes',
  'Asthma',
  'Heart Disease',
  'Kidney Disease',
  'Thyroid Disorder',
  'Cancer',
  'Arthritis',
];

const frequencyOptions = [
  'Once daily',
  'Twice daily',
  'Three times daily',
  'Four times daily',
  'Every 4 hours',
  'Every 6 hours',
  'Every 8 hours',
  'As needed',
];

function normalizeSoapNotes(soapNotes = {}) {
  return {
    subjective: soapNotes.subjective || '',
    objective: soapNotes.objective || '',
    assessment: soapNotes.assessment || '',
    plan: soapNotes.plan || '',
  };
}

function makeDraftMedication() {
  return {
    id: `rx-${Date.now()}-${Math.round(Math.random() * 1000)}`,
    medicationName: '',
    dosage: '',
    frequency: '',
    duration: '',
    instructions: '',
  };
}

function clonePrescriptions(prescriptions = []) {
  return prescriptions.map((medication, index) => ({
    ...medication,
    id: medication.id || `rx-draft-${Date.now()}-${index}`,
  }));
}

function getPatientCertificate(patient) {
  return (
    patient.medicalCertificates?.[0] || {
      id: 'draft-certificate',
      patientName: patient.name,
      diagnosis: '',
      restDays: '',
      notes: '',
    }
  );
}

function formatTimer(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
}

function Detail({ label, value }) {
  return (
    <View style={styles.detailBox}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

function HistoryChip({ label, tone = 'neutral' }) {
  return (
    <View style={[styles.historyChip, tone === 'danger' && styles.historyChipDanger]}>
      <Text style={[styles.historyChipText, tone === 'danger' && styles.historyChipTextDanger]}>{label}</Text>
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

function FieldInput({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  multiline,
  editable = true,
  maxLength,
}) {
  return (
    <View style={styles.fieldWrapper}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#94a3b8"
        keyboardType={keyboardType}
        multiline={multiline}
        maxLength={maxLength}
        editable={editable}
        textAlignVertical={multiline ? 'top' : 'center'}
        style={[styles.fieldInput, multiline && styles.multilineInput, !editable && styles.disabledInput]}
      />
    </View>
  );
}

function makeLabRequest(testName, instructions = '') {
  const safeTestName = sanitizeInput(testName);
  const safeInstructions = sanitizeInput(instructions);
  const slug = safeTestName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  return {
    id: `lab-${Date.now()}-${slug}`,
    testName: safeTestName,
    reason: 'Requested during consultation',
    priority: 'Routine',
    notes: safeInstructions,
  };
}

function LabTestOption({ label, selected, onToggle }) {
  return (
    <TouchableOpacity
      activeOpacity={0.78}
      onPress={onToggle}
      style={styles.labTestOption}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
    >
      <View style={[styles.labCheckbox, selected && styles.labCheckboxSelected]}>
        {selected ? (
          <View style={styles.labCheckMark}>
            <View style={[styles.labCheckLine, styles.labCheckShort]} />
            <View style={[styles.labCheckLine, styles.labCheckLong]} />
          </View>
        ) : null}
      </View>
      <Text style={styles.labOptionLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

function TrashIcon() {
  return (
    <View style={styles.trashIcon}>
      <View style={styles.trashHandle} />
      <View style={styles.trashLid} />
      <View style={styles.trashCan}>
        <View style={styles.trashCanLine} />
        <View style={styles.trashCanLine} />
      </View>
    </View>
  );
}

export default function PatientConsultationScreen({
  doctor,
  patient,
  initialSegment = 'info',
  onSegmentChange,
  onUpdatePatient,
  onUpdatePatientStatus,
  onCompleteConsultation,
}) {
  const { height: windowHeight } = useWindowDimensions();
  const pageScrollRef = useRef(null);
  const labInstructionsInputRef = useRef(null);
  const [activeSegment, setActiveSegment] = useState(initialSegment);
  const [elapsedSeconds, setElapsedSeconds] = useState(4);
  const [customLabTestName, setCustomLabTestName] = useState('');
  const [labInstructionsDraft, setLabInstructionsDraft] = useState(patient.labRequestInstructions || '');
  const [openFrequencyMedicationId, setOpenFrequencyMedicationId] = useState(null);
  const [soapDraft, setSoapDraft] = useState(() => normalizeSoapNotes(patient.soapNotes));
  const [prescriptionDrafts, setPrescriptionDrafts] = useState(() => clonePrescriptions(patient.prescriptions));
  const [certificateDraft, setCertificateDraft] = useState(() => getPatientCertificate(patient));
  
  // Validation and confirmation state
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
  const [medicationToDelete, setMedicationToDelete] = useState(null);
  const [error, setError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isEditingCertificate, setIsEditingCertificate] = useState(true);
  const [isEditingPrescription, setIsEditingPrescription] = useState(true);
  const [isEditingSoap, setIsEditingSoap] = useState(true);
  const [isEditingLabInstructions, setIsEditingLabInstructions] = useState(!patient.labRequestInstructions);
  const [isChatComposerFocused, setIsChatComposerFocused] = useState(false);
  
  const frequencyPickerListMaxHeight = Math.min(360, Math.max(220, windowHeight - 260));

  const isPrescriptionDirty = useMemo(() => {
    if (prescriptionDrafts.length !== patient.prescriptions.length) return true;
    for (let i = 0; i < prescriptionDrafts.length; i++) {
      const draft = prescriptionDrafts[i];
      const original = patient.prescriptions[i];
      if (
        draft.medicationName !== original.medicationName ||
        draft.dosage !== original.dosage ||
        draft.frequency !== original.frequency ||
        draft.duration !== original.duration ||
        (draft.instructions || '') !== (original.instructions || '')
      ) {
        return true;
      }
    }
    return false;
  }, [prescriptionDrafts, patient.prescriptions]);

  const isCertificateDirty = useMemo(() => {
    const original = getPatientCertificate(patient);
    return (
      certificateDraft.diagnosis !== original.diagnosis ||
      String(certificateDraft.restDays || '') !== String(original.restDays || '') ||
      (certificateDraft.notes || '') !== (original.notes || '')
    );
  }, [certificateDraft, patient.medicalCertificates, patient.name]);

  const isSoapDirty = useMemo(() => {
    const original = normalizeSoapNotes(patient.soapNotes);
    return (
      soapDraft.subjective !== original.subjective ||
      soapDraft.objective !== original.objective ||
      soapDraft.assessment !== original.assessment ||
      soapDraft.plan !== original.plan
    );
  }, [soapDraft, patient.soapNotes]);

  const isLabInstructionsDirty = useMemo(() => {
    return labInstructionsDraft !== (patient.labRequestInstructions || '');
  }, [labInstructionsDraft, patient.labRequestInstructions]);

  useEffect(() => {
    setActiveSegment(initialSegment);
    setOpenFrequencyMedicationId(null);
  }, [initialSegment, patient.id]);

  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedSeconds((seconds) => seconds + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [patient.id]);

  useEffect(() => {
    setSoapDraft(normalizeSoapNotes(patient.soapNotes));
    setPrescriptionDrafts(clonePrescriptions(patient.prescriptions));
    setCertificateDraft(getPatientCertificate(patient));
  }, [patient.id]);

  useEffect(() => {
    setSoapDraft(normalizeSoapNotes(patient.soapNotes));
  }, [patient.soapNotes]);

  useEffect(() => {
    setPrescriptionDrafts(clonePrescriptions(patient.prescriptions));
  }, [patient.prescriptions]);

  useEffect(() => {
    setCertificateDraft(getPatientCertificate(patient));
  }, [patient.medicalCertificates, patient.name]);

  useEffect(() => {
    setLabInstructionsDraft(patient.labRequestInstructions || '');
    setIsEditingLabInstructions(!patient.labRequestInstructions);
  }, [patient.id, patient.labRequestInstructions]);

  const changeSegment = (segment) => {
    setActiveSegment(segment);
    setOpenFrequencyMedicationId(null);
    if (onSegmentChange) {
      onSegmentChange(segment);
    }
  };

  const updateSoap = (field, value) => {
    setSoapDraft((currentDraft) => ({
      ...currentDraft,
      [field]: value,
    }));
  };

  const reviewSoap = () => {
    setError('');

    if (
      !soapDraft.subjective?.trim() ||
      !soapDraft.objective?.trim() ||
      !soapDraft.assessment?.trim() ||
      !soapDraft.plan?.trim()
    ) {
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

  const confirmSoap = async () => {
    setIsProcessing(true);
    try {
      // Sanitize SOAP notes before saving
      const sanitizedSoap = {
        subjective: sanitizeInput(soapDraft.subjective),
        objective: sanitizeInput(soapDraft.objective),
        assessment: sanitizeInput(soapDraft.assessment),
        plan: sanitizeInput(soapDraft.plan),
      };

      onUpdatePatient(patient.id, (currentPatient) => ({
        ...currentPatient,
        soapNotes: {
          ...currentPatient.soapNotes,
          ...sanitizedSoap,
        },
      }));
      Alert.alert('Consultation notes saved', 'The updated notes have been saved.');
      setError('');
    } catch (err) {
      setError('Failed to save consultation notes');
    } finally {
      setIsProcessing(false);
    }
  };

  const reviewPrescription = () => {
    setError('');
    
    if (prescriptionDrafts.length === 0) {
      setError('Please add at least one medication');
      return;
    }

    const invalidMedications = prescriptionDrafts
      .map((med, index) => ({ med, index, validation: validateMedication(med) }))
      .filter(({ validation }) => {
        return !validation.isValid;
      });

    if (invalidMedications.length > 0) {
      const firstInvalid = invalidMedications[0];
      setError(`Medication #${firstInvalid.index + 1}: ${formatValidationErrors(firstInvalid.validation.errors)}`);
      return;
    }

    for (let i = 0; i < prescriptionDrafts.length; i++) {
      const med = prescriptionDrafts[i];
      const dosageRegex = /^\d+(\.\d+)?(\s*-\s*\d+(\.\d+)?)?\s*(mg|g|kg|ml|mcg|iu|tbsp|tsp|drop|drops|tablet|tablets|capsule|capsules|puff|puffs|units|unit|meq)$/i;
      if (!dosageRegex.test(med.dosage?.trim())) {
        setError(`Medication #${i + 1}: Dosage must start with a number followed by a valid unit (e.g., 500mg, 10 ml, 1-2 tablets).`);
        return;
      }
      
      const durationRegex = /^\d+(\.\d+)?(\s*-\s*\d+(\.\d+)?)?\s*(day|days|week|weeks|month|months|yr|yrs|year|years)$/i;
      if (!durationRegex.test(med.duration?.trim())) {
        setError(`Medication #${i + 1}: Duration must start with a number followed by days/weeks/months (e.g., 7 days, 1-2 weeks).`);
        return;
      }
    }

    setIsEditingPrescription(false);
  };

  const confirmPrescription = async () => {
    setIsProcessing(true);
    try {
      // Sanitize medications before saving
      const sanitizedPrescriptions = prescriptionDrafts.map(med => ({
        ...med,
        medicationName: sanitizeInput(med.medicationName),
        dosage: sanitizeInput(med.dosage),
        frequency: sanitizeInput(med.frequency),
        duration: sanitizeInput(med.duration),
        instructions: sanitizeInput(med.instructions || ''),
      }));

      onUpdatePatient(patient.id, (currentPatient) => ({
        ...currentPatient,
        prescriptions: sanitizedPrescriptions,
      }));
      setOpenFrequencyMedicationId(null);
      setError('');
      Alert.alert('Prescription saved', 'The prescription changes have been saved.');
    } catch (err) {
      setError('Failed to save prescription');
    } finally {
      setIsProcessing(false);
    }
  };

  const addMedication = () => {
    setPrescriptionDrafts((currentDrafts) => [
      ...currentDrafts,
      makeDraftMedication(),
    ]);
    setIsEditingPrescription(true);
  };

  const updateMedication = (medicationId, patch) => {
    setPrescriptionDrafts((currentDrafts) =>
      currentDrafts.map((medication) =>
        medication.id === medicationId ? { ...medication, ...patch } : medication
      )
    );
  };

  const handleDeleteMedicationClick = (medicationId) => {
    setMedicationToDelete(medicationId);
    setShowDeleteConfirmation(true);
  };

  const confirmDeleteMedication = () => {
    if (medicationToDelete) {
      setPrescriptionDrafts((currentDrafts) =>
        currentDrafts.filter((medication) => medication.id !== medicationToDelete)
      );

      if (openFrequencyMedicationId === medicationToDelete) {
        setOpenFrequencyMedicationId(null);
      }

      setShowDeleteConfirmation(false);
      setMedicationToDelete(null);
    }
  };

  const removeMedication = (medicationId) => {
    handleDeleteMedicationClick(medicationId);
  };

  const selectFrequency = (medicationId, frequency) => {
    updateMedication(medicationId, { frequency });
    setOpenFrequencyMedicationId(null);
  };

  const toggleLabRequest = (testName) => {
    onUpdatePatient(patient.id, (currentPatient) => {
      const hasRequest = currentPatient.labRequests.some((lab) => lab.testName === testName);

      return {
        ...currentPatient,
        labRequests: hasRequest
          ? currentPatient.labRequests.filter((lab) => lab.testName !== testName)
          : [
              ...currentPatient.labRequests,
              makeLabRequest(testName),
            ],
      };
    });
  };

  const addCustomLabRequest = () => {
    const testName = sanitizeInput(customLabTestName);
    const validation = validateLabRequest({
      testName,
      urgency: 'Routine',
      notes: '',
    });

    if (!validation.isValid) {
      Alert.alert('Invalid laboratory request', formatValidationErrors(validation.errors));
      return;
    }

    const alreadyAdded = patient.labRequests.some(
      (lab) => lab.testName.toLowerCase() === testName.toLowerCase()
    );

    if (alreadyAdded) {
      Alert.alert('Already added', `${testName} is already in the laboratory requests.`);
      return;
    }

    onUpdatePatient(patient.id, (currentPatient) => ({
      ...currentPatient,
      labRequests: [
        ...currentPatient.labRequests,
        makeLabRequest(testName),
      ],
    }));
    setCustomLabTestName('');
  };

  const removeLabRequest = (testName) => {
    onUpdatePatient(patient.id, (currentPatient) => ({
      ...currentPatient,
      labRequests: currentPatient.labRequests.filter((lab) => lab.testName !== testName),
    }));
  };

  const confirmLabInstructions = () => {
    const sanitizedInstructions = sanitizeInput(labInstructionsDraft);
    const validation = validateTextField(sanitizedInstructions, 'Additional instructions', 0, 1000);

    if (!validation.isValid) {
      setError(validation.error);
      return;
    }

    labInstructionsInputRef.current?.blur();
    Keyboard.dismiss();
    setIsChatComposerFocused(false);

    onUpdatePatient(patient.id, (currentPatient) => ({
      ...currentPatient,
      labRequestInstructions: sanitizedInstructions,
    }));
    setLabInstructionsDraft(sanitizedInstructions);
    setIsEditingLabInstructions(false);
    setError('');
    Alert.alert('Laboratory instructions saved', 'The additional instructions have been saved.');
  };

  const updateCertificate = (patch) => {
    setCertificateDraft((currentDraft) => ({
      ...currentDraft,
      id: currentDraft.id || `cert-${Date.now()}`,
      patientName: patient.name,
      ...patch,
    }));
  };

  const confirmCertificate = () => {
    const diagnosis = sanitizeInput(certificateDraft.diagnosis);
    const restDays = sanitizeInput(String(certificateDraft.restDays || ''));
    const notes = sanitizeInput(certificateDraft.notes || '');
    const validations = [
      validateRequired(diagnosis, 'Diagnosis', 200),
      validateRequired(restDays, 'Recommended rest days', 3),
      validateNumber(restDays, 'Recommended rest days', 0, 365),
      validateRequired(notes, 'Doctor notes', 500),
    ];
    const failedValidation = validations.find((validation) => !validation.isValid);

    if (failedValidation) {
      setError(failedValidation.error);
      return;
    }

    onUpdatePatient(patient.id, (currentPatient) => {
      const existingCertificate = currentPatient.medicalCertificates?.[0] || {};

      return {
        ...currentPatient,
        medicalCertificates: [
          {
            ...existingCertificate,
            ...certificateDraft,
            id: existingCertificate.id || certificateDraft.id || `cert-${Date.now()}`,
            diagnosis,
            restDays,
            notes,
            patientName: currentPatient.name,
          },
        ],
      };
    });
    setError('');
    Alert.alert('Medical certificate saved', 'The certificate changes have been saved.');
  };

  const sendMessage = (text) => {
    const sanitizedText = sanitizeInput(text);
    const validation = validateTextField(sanitizedText, 'Message', 1, 2000);

    if (!validation.isValid) {
      setError(validation.error);
      return;
    }

    onUpdatePatient(patient.id, (currentPatient) => ({
      ...currentPatient,
      messages: [
        ...currentPatient.messages,
        {
          id: `msg-${Date.now()}`,
          type: 'doctor',
          text: sanitizedText,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ],
    }));
    setError('');
  };

  const approveRequest = () => {
    onUpdatePatientStatus(patient.id, 'In Consultation', {
      consultationRequestStatus: 'Approved',
      requestDecisionNote: 'Approved by the doctor for active consultation.',
    });
    Alert.alert('Request approved', `${patient.name} is now marked In Consultation.`);
  };

  const rejectRequest = () => {
    onUpdatePatient(patient.id, (currentPatient) => ({
      ...currentPatient,
      status: currentPatient.status === 'Completed' ? currentPatient.status : 'Waiting',
      consultationRequestStatus: 'Rejected',
      requestDecisionNote: 'Rejected by the doctor. Patient needs queue review before consultation.',
      messages: [
        ...currentPatient.messages,
        {
          id: `reject-${Date.now()}`,
          type: 'system',
          text: 'Consultation request was rejected by the doctor.',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ],
    }));
    Alert.alert('Request rejected', `${patient.name} has been marked for queue review.`);
  };

  const renderRequest = () => (
    <SectionCard title="Consultation Request" subtitle="Approve or reject assigned patient requests">
      <View style={styles.requestSummary}>
        <View style={styles.requestSummaryTop}>
          <Text style={styles.requestTitle}>Current request status</Text>
          <StatusBadge status={patient.consultationRequestStatus || 'Pending'} compact />
        </View>
        <Text style={styles.paragraph}>{patient.requestDecisionNote || 'Awaiting doctor decision.'}</Text>
      </View>

      <View style={styles.requestActions}>
        <ActionButton
          title="Approve Request"
          onPress={approveRequest}
          tone="success"
          disabled={patient.consultationRequestStatus === 'Approved' || patient.status === 'Completed'}
          style={styles.requestButton}
        />
        <ActionButton
          title="Reject Request"
          onPress={rejectRequest}
          tone="danger"
          disabled={patient.consultationRequestStatus === 'Rejected' || patient.status === 'Completed'}
          style={styles.requestButton}
        />
      </View>

      <Text style={styles.helperText}>
        Approving moves the patient to In Consultation. Rejecting marks the request for queue review.
      </Text>
    </SectionCard>
  );

  const renderTriage = () => (
    <SectionCard title="Triage Notes From Nurse" subtitle={`Triaged at ${patient.triagedTime}`}>
      <Text style={styles.groupTitle}>Patient Submitted Concern</Text>
      <Text style={styles.paragraph}>{patient.complaint}</Text>

      <Text style={styles.groupTitle}>Original Complaint</Text>
      <Text style={styles.paragraph}>{patient.complaint}</Text>

      <Text style={styles.groupTitle}>Vital Signs</Text>
      <View style={styles.detailGrid}>
        <Detail label="Blood Pressure" value={patient.vitalSigns.bloodPressure} />
        <Detail label="Heart Rate" value={patient.vitalSigns.heartRate} />
        <Detail label="Temperature" value={patient.vitalSigns.temperature} />
        <Detail label="Oxygen Saturation" value={patient.vitalSigns.oxygenSaturation} />
      </View>

      <Text style={styles.groupTitle}>Nurse Notes</Text>
      <Text style={styles.paragraph}>{patient.nurseNotes}</Text>
    </SectionCard>
  );

  const renderRecords = () => {
    const completeHistory = patient.completeMedicalHistory || {};
    const activeDiseases = completeHistory.activeDiseases?.length
      ? completeHistory.activeDiseases
      : patient.medicalHistory || [];
    const allergies = completeHistory.allergies?.length
      ? completeHistory.allergies
      : patient.allergies || [];
    const currentMedications = completeHistory.currentMedications?.length
      ? completeHistory.currentMedications
      : patient.prescriptions?.map((medication) =>
          [medication.medicationName, medication.dosage, medication.frequency].filter(Boolean).join(' - ')
        ) || [];
    const socialHistory = completeHistory.socialHistory || {};

    return (
      <SectionCard title="Complete Medical History" subtitle="Nurse station patient profile">
        <View style={styles.completeHistoryCard}>
          <View style={styles.completeHistoryHeader}>
            <View style={styles.completeHistoryIcon}>
              <Text style={styles.completeHistoryIconText}>H</Text>
            </View>
            <Text style={styles.completeHistoryTitle}>Medical History</Text>
          </View>

          <View style={styles.historySection}>
            <Text style={styles.historySectionTitle}>Active Diseases</Text>
            <View style={styles.historyChipGrid}>
              {(activeDiseases.length ? activeDiseases : defaultActiveDiseases).map((disease) => (
                <HistoryChip key={disease} label={disease} />
              ))}
            </View>
          </View>

          <View style={[styles.historySection, styles.allergySection]}>
            <Text style={[styles.historySectionTitle, styles.allergyTitle]}>
              Allergies (Auto-saves to Patient Profile)
            </Text>
            <View style={styles.historyChipGrid}>
              {allergies.length ? (
                allergies.map((allergy) => <HistoryChip key={allergy} label={allergy} tone="danger" />)
              ) : (
                <Text style={styles.historyEmptyText}>No allergies recorded.</Text>
              )}
            </View>
          </View>

          <HistoryTextBlock
            label="Past Diseases"
            value={completeHistory.pastDiseases}
            placeholder="List past diseases, conditions, or illnesses..."
          />
          <HistoryTextBlock
            label="Family History"
            value={completeHistory.familyHistory}
            placeholder="Family medical history (parents, siblings, etc.)..."
          />

          <View style={styles.socialHistoryGrid}>
            <HistoryTextBlock
              label="Smoking"
              value={socialHistory.smoking}
              placeholder="e.g., Non-smoker, 10/day"
              compact
            />
            <HistoryTextBlock
              label="Drinking"
              value={socialHistory.drinking}
              placeholder="e.g., Occasional, Daily"
              compact
            />
          </View>

          <HistoryTextBlock
            label="Lifestyle Notes"
            value={socialHistory.lifestyleNotes}
            placeholder="Diet, exercise, occupation, stress factors..."
          />
          <HistoryTextBlock
            label="Surgeries"
            value={completeHistory.surgeries}
            placeholder="List previous surgeries with dates if available..."
          />

          <View style={styles.historySection}>
            <Text style={styles.historySectionTitle}>Current Medications</Text>
            <View style={styles.historyChipGrid}>
              {currentMedications.length ? (
                currentMedications.map((medication) => <HistoryChip key={medication} label={medication} />)
              ) : (
                <Text style={styles.historyEmptyText}>No current medications recorded.</Text>
              )}
            </View>
          </View>
        </View>
      </SectionCard>
    );
  };

  const renderSoap = () => (
    <SectionCard
      title="Consultation Notes"
      subtitle="SOAP documentation for this visit"
    >
      {isEditingSoap ? (
        <View>
          <SOAPInput
            label="Subjective"
            value={soapDraft.subjective}
            onChangeText={(value) => updateSoap('subjective', value)}
            placeholder="Patient's reported symptoms and history..."
          />
          <SOAPInput
            label="Objective"
            value={soapDraft.objective}
            onChangeText={(value) => updateSoap('objective', value)}
            placeholder="Clinical findings, vital signs, examination results..."
          />
          <SOAPInput
            label="Assessment"
            value={soapDraft.assessment}
            onChangeText={(value) => updateSoap('assessment', value)}
            placeholder="Diagnosis and clinical impression..."
          />
          <SOAPInput
            label="Plan"
            value={soapDraft.plan}
            onChangeText={(value) => updateSoap('plan', value)}
            placeholder="Treatment plan, medications, follow-up..."
          />
        </View>
      ) : null}

      {!isEditingSoap ? (
        <View style={styles.documentPreviewCard}>
          <View style={styles.documentHeader}>
            <Text style={styles.documentKicker}>Official Documentation</Text>
            <Text style={styles.documentTitle}>SOAP Notes</Text>
          </View>
          <View style={styles.documentBody}>
            <View style={styles.documentSection}>
              <Text style={styles.documentSectionLabel}>Subjective</Text>
              <Text style={styles.documentSectionText}>{soapDraft.subjective}</Text>
            </View>
            <View style={styles.documentSection}>
              <Text style={styles.documentSectionLabel}>Objective</Text>
              <Text style={styles.documentSectionText}>{soapDraft.objective}</Text>
            </View>
            <View style={styles.documentSection}>
              <Text style={styles.documentSectionLabel}>Assessment</Text>
              <Text style={styles.documentSectionText}>{soapDraft.assessment}</Text>
            </View>
            <View style={styles.documentSection}>
              <Text style={styles.documentSectionLabel}>Plan</Text>
              <Text style={styles.documentSectionText}>{soapDraft.plan}</Text>
            </View>
          </View>
        </View>
      ) : null}

      {isEditingSoap ? (
        <ActionButton
          title="Review Notes"
          onPress={reviewSoap}
          tone="primary"
          style={styles.marginTopAction}
        />
      ) : (
        <View style={styles.certificateButtonGroup}>
          <ActionButton
            title="Edit Details"
            onPress={() => setIsEditingSoap(true)}
            tone="ghost"
            style={styles.certificateHalfButton}
          />
          <ActionButton
            title="Confirm Notes"
            onPress={confirmSoap}
            tone="success"
            disabled={!isSoapDirty}
            style={styles.certificateHalfButton}
          />
        </View>
      )}
    </SectionCard>
  );

  const renderHistory = () => (
    <SectionCard title="Consultation History" subtitle="Past consultations, treatments and record summaries">
      {patient.consultationHistory.length === 0 ? (
        <EmptyState title="No consultation history yet" subtitle="Past consultations will appear here." />
      ) : (
        patient.consultationHistory.map((history) => (
          <View key={history.id} style={styles.historyCard}>
            <Text style={styles.historyDate}>{history.date}</Text>
            <Text style={styles.historyDiagnosis}>{history.diagnosis}</Text>
            <Text style={styles.historyMeta}>
              {history.doctor} - {history.department}
            </Text>
            <Text style={styles.historySummary}>{history.summary}</Text>
          </View>
        ))
      )}
    </SectionCard>
  );

  const renderPrescription = () => {
    const medications = prescriptionDrafts;

    return (
      <View style={styles.prescriptionScreen}>
        <View style={styles.prescriptionHeader}>
          <View style={styles.prescriptionTitleGroup}>
            <Text style={styles.prescriptionTitle}>Prescription</Text>
            <Text style={styles.prescriptionSubtitle}>Add medications for the patient</Text>
          </View>
          <View style={styles.prescriptionHeaderActions}>
            <TouchableOpacity activeOpacity={0.82} onPress={addMedication} style={styles.addMedicationButton}>
              <Text style={styles.addMedicationPlus}>+</Text>
              <Text style={styles.addMedicationText}>Add Medication</Text>
            </TouchableOpacity>
          </View>
        </View>

        {medications.length === 0 ? (
          <EmptyState
            title="No medications prescribed yet"
            subtitle="Click Add Medication to start"
          />
        ) : isEditingPrescription ? (
          medications.map((medication, index) => {
            const frequencyOpen = openFrequencyMedicationId === medication.id;

            return (
              <View
                key={medication.id}
                style={[
                  styles.medicationFormCard,
                  frequencyOpen && styles.medicationFormCardActive,
                ]}
              >
                <View style={styles.medicationFormHeader}>
                  <Text style={styles.medicationFormTitle}>Medication #{index + 1}</Text>
                  <TouchableOpacity
                    activeOpacity={0.78}
                    onPress={() => removeMedication(medication.id)}
                    style={styles.medicationRemoveButton}
                    accessibilityLabel={`Remove medication ${index + 1}`}
                  >
                    <TrashIcon />
                  </TouchableOpacity>
                </View>

                <View style={styles.medicationField}>
                  <Text style={styles.medicationFieldLabel}>Medication Name</Text>
                  <TextInput
                    value={medication.medicationName || ''}
                    onChangeText={(value) => updateMedication(medication.id, { medicationName: value })}
                    placeholder="e.g., Amoxicillin"
                    placeholderTextColor="#64748b"
                    maxLength={200}
                    style={styles.medicationInput}
                  />
                </View>

                <View style={styles.medicationInlineRow}>
                  <View style={styles.medicationHalfField}>
                    <Text style={styles.medicationFieldLabel}>Dosage</Text>
                    <TextInput
                      value={medication.dosage || ''}
                      onChangeText={(value) => updateMedication(medication.id, { dosage: value })}
                      placeholder="e.g., 500mg"
                      placeholderTextColor="#64748b"
                      maxLength={100}
                      style={styles.medicationInput}
                    />
                  </View>

                  <View style={[styles.medicationHalfField, styles.frequencyField]}>
                    <Text style={styles.medicationFieldLabel}>Frequency</Text>
                    <TouchableOpacity
                      activeOpacity={0.82}
                      onPress={() =>
                        setOpenFrequencyMedicationId(frequencyOpen ? null : medication.id)
                      }
                      style={[
                        styles.frequencySelect,
                        frequencyOpen && styles.frequencySelectActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.frequencySelectText,
                          !medication.frequency && styles.frequencySelectPlaceholder,
                        ]}
                      >
                        {medication.frequency || 'Select frequency'}
                      </Text>
                      <View style={styles.frequencyChevron}>
                        <View style={styles.frequencyChevronLeft} />
                        <View style={styles.frequencyChevronRight} />
                      </View>
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.medicationDurationField}>
                  <Text style={styles.medicationFieldLabel}>Duration</Text>
                  <TextInput
                    value={medication.duration || ''}
                    onChangeText={(value) => updateMedication(medication.id, { duration: value })}
                    placeholder="e.g., 7 days"
                    placeholderTextColor="#64748b"
                    maxLength={100}
                    style={styles.medicationInput}
                  />
                </View>

                <View style={styles.medicationField}>
                  <Text style={styles.medicationFieldLabel}>Special Instructions</Text>
                  <TextInput
                    value={medication.instructions || ''}
                    onChangeText={(value) => updateMedication(medication.id, { instructions: value })}
                    placeholder="e.g., Take with food"
                    placeholderTextColor="#64748b"
                    maxLength={500}
                    style={styles.medicationInput}
                  />
                </View>
              </View>
            );
          })
        ) : (
          <View style={styles.prescriptionReviewContainer}>
            {medications.map((med, index) => (
              <View key={med.id} style={styles.prescriptionReviewCard}>
                <Text style={styles.prescriptionReviewTitle}>
                  #{index + 1}: {med.medicationName}
                </Text>
                <Text style={styles.prescriptionReviewDetail}>
                  <Text style={{fontWeight: 'bold'}}>Dosage:</Text> {med.dosage}
                </Text>
                <Text style={styles.prescriptionReviewDetail}>
                  <Text style={{fontWeight: 'bold'}}>Frequency:</Text> {med.frequency}
                </Text>
                <Text style={styles.prescriptionReviewDetail}>
                  <Text style={{fontWeight: 'bold'}}>Duration:</Text> {med.duration}
                </Text>
                {med.instructions ? (
                  <Text style={styles.prescriptionReviewDetail}>
                    <Text style={{fontWeight: 'bold'}}>Instructions:</Text> {med.instructions}
                  </Text>
                ) : null}
              </View>
            ))}
          </View>
        )}
        
        {medications.length > 0 && isEditingPrescription ? (
          <ActionButton
            title="Review Prescriptions"
            onPress={reviewPrescription}
            tone="primary"
            style={styles.marginTopAction}
          />
        ) : medications.length > 0 ? (
          <View style={styles.certificateButtonGroup}>
            <ActionButton
              title="Edit Details"
              onPress={() => setIsEditingPrescription(true)}
              tone="ghost"
              style={styles.certificateHalfButton}
            />
            <ActionButton
              title="Confirm Prescriptions"
              onPress={confirmPrescription}
              tone="success"
              disabled={!isPrescriptionDirty}
              style={styles.certificateHalfButton}
            />
          </View>
        ) : null}
      </View>
    );
  };

  const renderFrequencyPicker = () => {
    const medication = prescriptionDrafts.find((item) => item.id === openFrequencyMedicationId);
    const medicationIndex = prescriptionDrafts.findIndex((item) => item.id === medication?.id);

    return (
      <Modal
        animationType="fade"
        transparent
        visible={Boolean(medication)}
        onRequestClose={() => setOpenFrequencyMedicationId(null)}
      >
        <View style={styles.frequencyPickerOverlay}>
          <TouchableOpacity
            activeOpacity={1}
            onPress={() => setOpenFrequencyMedicationId(null)}
            style={styles.frequencyPickerBackdrop}
          />
          <View style={styles.frequencyPickerPanel}>
            <View style={styles.frequencyPickerHeader}>
              <View style={styles.frequencyPickerHeaderCopy}>
                <Text style={styles.frequencyPickerTitle}>Frequency</Text>
                <Text style={styles.frequencyPickerSubtitle}>Medication #{medicationIndex + 1}</Text>
              </View>
              <TouchableOpacity
                activeOpacity={0.78}
                onPress={() => setOpenFrequencyMedicationId(null)}
                style={styles.frequencyPickerClose}
                accessibilityLabel="Close frequency choices"
              >
                <View style={styles.frequencyPickerCloseIcon}>
                  <View style={[styles.frequencyPickerCloseLine, styles.frequencyPickerCloseLineLeft]} />
                  <View style={[styles.frequencyPickerCloseLine, styles.frequencyPickerCloseLineRight]} />
                </View>
              </TouchableOpacity>
            </View>

            <ScrollView
              nestedScrollEnabled
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator
              style={[styles.frequencyPickerList, { maxHeight: frequencyPickerListMaxHeight }]}
              contentContainerStyle={styles.frequencyPickerListContent}
            >
              {frequencyOptions.map((frequency) => {
                const selected = medication?.frequency === frequency;

                return (
                  <TouchableOpacity
                    key={frequency}
                    activeOpacity={0.82}
                    onPress={() => medication && selectFrequency(medication.id, frequency)}
                    style={[styles.frequencyPickerOption, selected && styles.frequencyPickerOptionSelected]}
                  >
                    <View style={styles.frequencyPickerOptionMain}>
                      <View style={[styles.frequencyPickerAccent, selected && styles.frequencyPickerAccentSelected]} />
                      <Text
                        style={[
                          styles.frequencyPickerOptionText,
                          selected && styles.frequencyPickerOptionTextSelected,
                        ]}
                      >
                        {frequency}
                      </Text>
                    </View>
                    {selected ? (
                      <View style={styles.frequencyPickerCheck}>
                        <View style={[styles.frequencyPickerCheckLine, styles.frequencyPickerCheckShort]} />
                        <View style={[styles.frequencyPickerCheckLine, styles.frequencyPickerCheckLong]} />
                      </View>
                    ) : null}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  };

  const renderLabs = () => {
    const selectedLabNames = new Set(patient.labRequests.map((lab) => lab.testName));
    const selectedLabRequests = patient.labRequests;

    return (
      <View style={styles.labRequestScreen}>
        <View style={styles.labIntro}>
          <Text style={styles.labPageTitle}>Laboratory Requests</Text>
          <Text style={styles.labPageSubtitle}>Select tests to be performed</Text>
        </View>

        <View style={styles.labPanel}>
          <Text style={styles.labPanelTitle}>Common Laboratory Tests</Text>
          <View style={styles.labTestsGrid}>
            {labTestColumns.map((column, columnIndex) => (
              <View key={`lab-column-${columnIndex}`} style={styles.labTestsColumn}>
                {column.map((testName) => (
                  <LabTestOption
                  
                    key={testName}
                    label={testName}
                    selected={selectedLabNames.has(testName)}
                    onToggle={() => toggleLabRequest(testName)}
                  />
                ))}
              </View>
            ))}
          </View>
        </View>

        <View style={styles.labPanel}>
          <Text style={styles.labPanelTitle}>Add Custom Test</Text>
          <View style={styles.customTestRow}>
            <TextInput
              value={customLabTestName}
              onChangeText={setCustomLabTestName}
              placeholder="Enter custom test name"
              placeholderTextColor="#94a3b8"
              maxLength={200}
              returnKeyType="done"
              onSubmitEditing={addCustomLabRequest}
              style={styles.customTestInput}
            />
            <TouchableOpacity activeOpacity={0.82} onPress={addCustomLabRequest} style={styles.customTestButton}>
              <Text style={styles.customTestButtonText}>+ Add</Text>
            </TouchableOpacity>
          </View>
        </View>

        {selectedLabRequests.length > 0 ? (
          <View style={styles.labPanel}>
            <Text style={styles.labPanelTitle}>Selected Tests</Text>
            <View style={styles.selectedTestsList}>
              {selectedLabRequests.map((lab) => (
                <View key={lab.id} style={styles.selectedTestRow}>
                  <Text style={styles.selectedTestName}>{lab.testName}</Text>
                  <TouchableOpacity
                    activeOpacity={0.78}
                    onPress={() => removeLabRequest(lab.testName)}
                    style={styles.selectedTestRemove}
                    accessibilityLabel={`Remove ${lab.testName}`}
                  >
                    <TrashIcon />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        <View style={styles.labPanel}>
          <Text style={styles.labPanelTitle}>Additional Instructions</Text>
          {isEditingLabInstructions ? (
            <TextInput
              ref={labInstructionsInputRef}
              value={labInstructionsDraft}
              onChangeText={setLabInstructionsDraft}
              placeholder="Enter laboratory instructions..."
              placeholderTextColor="#94a3b8"
              maxLength={1000}
              multiline
              textAlignVertical="top"
              onFocus={focusChatComposer}
              onBlur={() => setIsChatComposerFocused(false)}
              style={styles.labInstructionsInput}
            />
          ) : (
            <View style={styles.labInstructionsPreview}>
              <Text
                style={[
                  styles.labInstructionsPreviewText,
                  !patient.labRequestInstructions && styles.labInstructionsPlaceholderText,
                ]}
              >
                {patient.labRequestInstructions || 'No additional instructions saved.'}
              </Text>
            </View>
          )}

          <View style={styles.labInstructionsActions}>
            <ActionButton
              title="Edit"
              onPress={() => setIsEditingLabInstructions(true)}
              tone="ghost"
              style={styles.labInstructionsButton}
            />
            <ActionButton
              title="Confirm"
              onPress={confirmLabInstructions}
              tone="success"
              disabled={!isEditingLabInstructions || !isLabInstructionsDirty}
              style={styles.labInstructionsButton}
            />
          </View>
        </View>

      </View>
    );
  };

  const renderCertificate = () => {
    const activeCertificate = certificateDraft;

    return (
      <SectionCard
        title="Medical Certificate"
        subtitle="Prepare a printable patient certificate"
      >
        {isEditingCertificate ? (
          <View>
            <FieldInput label="Patient Name" value={patient.name} editable={false} placeholder="" />
            <FieldInput
              label="Diagnosis"
              value={activeCertificate.diagnosis}
              onChangeText={(value) => updateCertificate({ diagnosis: value })}
              placeholder="Enter diagnosis"
              maxLength={200}
            />
            <FieldInput
              label="Recommended Rest Days"
              value={activeCertificate.restDays}
              onChangeText={(value) => updateCertificate({ restDays: value })}
              placeholder="Example: 2"
              keyboardType="number-pad"
              maxLength={3}
            />
            <FieldInput
              label="Doctor Notes"
              value={activeCertificate.notes}
              onChangeText={(value) => updateCertificate({ notes: value })}
              placeholder="Add advice, work restrictions, or follow-up notes"
              multiline
              maxLength={500}
            />
          </View>
        ) : null}

      {!isEditingCertificate ? (
        <View style={styles.documentPreviewCard}>
          <View style={styles.documentHeader}>
            <Text style={styles.documentKicker}>Official Documentation</Text>
            <Text style={styles.documentTitle}>Medical Certificate</Text>
          </View>
          <View style={styles.documentBody}>
            <View style={styles.documentSection}>
              <Text style={styles.documentSectionLabel}>Patient Name</Text>
              <Text style={styles.documentSectionText}>{patient.name}</Text>
            </View>
            <View style={styles.documentSection}>
              <Text style={styles.documentSectionLabel}>Diagnosis</Text>
              <Text style={styles.documentSectionText}>{activeCertificate.diagnosis || 'Pending diagnosis'}</Text>
            </View>
            <View style={styles.documentSection}>
              <Text style={styles.documentSectionLabel}>Recommended Rest Days</Text>
              <Text style={styles.documentSectionText}>{activeCertificate.restDays ? `${activeCertificate.restDays} Days` : 'Not set'}</Text>
            </View>
            <View style={styles.documentSection}>
              <Text style={styles.documentSectionLabel}>Doctor Notes</Text>
              <Text style={styles.documentSectionText}>{activeCertificate.notes || 'None'}</Text>
            </View>
          </View>
        </View>
      ) : null}

        {isEditingCertificate ? (
          <ActionButton
            title="Review Certificate"
            onPress={() => setIsEditingCertificate(false)}
            tone="primary"
            style={styles.marginTopAction}
          />
        ) : (
          <View style={styles.certificateButtonGroup}>
            <ActionButton
              title="Edit Details"
              onPress={() => setIsEditingCertificate(true)}
              tone="ghost"
              style={styles.certificateHalfButton}
            />
            <ActionButton
              title="Generate Medical Certificate"
              onPress={confirmCertificate}
              tone="success"
            disabled={!isCertificateDirty}
              style={styles.certificateHalfButton}
            />
          </View>
        )}
      </SectionCard>
    );
  };

  const focusChatComposer = useCallback(() => {
    setIsChatComposerFocused(true);
    [80, 240, 420].forEach((delay) => {
      setTimeout(() => {
        pageScrollRef.current?.scrollToEnd({ animated: true });
      }, delay);
    });
  }, []);

  const renderChat = () => (
    <SectionCard title="Patient Communication" subtitle={`Started consultation with ${patient.name}`} style={styles.chatSectionCard}>
      <View style={styles.chatSectionWrapper}>
        <ChatBox
          messages={patient.messages}
          onSend={sendMessage}
          patient={patient}
          onComposerFocus={focusChatComposer}
          onComposerBlur={() => setIsChatComposerFocused(false)}
        />
      </View>
    </SectionCard>
  );

  const renderActiveSegment = () => {
    if (activeSegment === 'request') {
      return renderRequest();
    }

    if (activeSegment === 'triage') {
      return renderTriage();
    }

    if (activeSegment === 'records') {
      return renderRecords();
    }

    if (activeSegment === 'soap') {
      return renderSoap();
    }

    if (activeSegment === 'history') {
      return renderHistory();
    }

    if (activeSegment === 'prescription') {
      return renderPrescription();
    }

    if (activeSegment === 'labs') {
      return renderLabs();
    }

    if (activeSegment === 'certificate') {
      return renderCertificate();
    }

    if (activeSegment === 'chat') {
      return renderChat();
    }

    return <PatientInfoCard patient={patient} />;
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
    >
      <Header doctor={doctor} />
      <ScrollView
        ref={pageScrollRef}
        style={styles.pageScrollView}
        contentContainerStyle={[styles.pageContent, styles.pageContentGrow]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <View style={styles.patientHeader}>
          <View style={styles.patientTopRow}>
            <View style={styles.patientAvatar}>
              <Text style={styles.patientAvatarText}>{patient.initials}</Text>
            </View>
            <View style={styles.patientMain}>
              <Text style={styles.patientName}>{patient.name}</Text>
              <View style={styles.metaRow}>
                <Text style={styles.patientMeta}>{patient.specialty}</Text>
                <Text style={styles.metaDot}>-</Text>
                <Text style={styles.patientMeta}>{patient.consultationType}</Text>
              </View>
            </View>
            <StatusBadge status={patient.status} compact />
          </View>

          <View style={styles.requestBadgeRow}>
            <Text style={styles.requestBadgeLabel}>Request</Text>
            <StatusBadge status={patient.consultationRequestStatus || 'Pending'} compact />
          </View>

          <View style={styles.consultInfoRow}>
            <View style={styles.timerCard}>
              <Text style={styles.timerLabel}>Duration</Text>
              <Text style={styles.timerValue}>{formatTimer(elapsedSeconds)}</Text>
            </View>
            <View style={styles.videoPill}>
              <Text style={styles.videoPillText}>Video Ready</Text>
            </View>
          </View>

          <View style={styles.headerActions}>
            <ActionButton
              title="Start Video Call"
              onPress={() => Alert.alert('Video call', `Starting secure call with ${patient.name}.`)}
              style={styles.headerActionButton}
            />
            <ActionButton
              title="Complete Consultation"
              onPress={() => onCompleteConsultation(patient.id)}
              tone="success"
              disabled={patient.status === 'Completed'}
              style={styles.headerActionButton}
            />
          </View>
        </View>

        <View style={styles.tabsShell}>
          <TopSegmentTabs tabs={segmentTabs} activeTab={activeSegment} onChange={changeSegment} />
        </View>

        <View style={styles.content}>{renderActiveSegment()}</View>
      </ScrollView>
      {renderFrequencyPicker()}

      {/* Error Alert */}
      {error ? (
        <View style={styles.errorAlertContainer}>
          <ErrorAlert
            message={error}
            onDismiss={() => setError('')}
          />
        </View>
      ) : null}

      {/* Delete Medication Confirmation */}
      <ConfirmationDialog
        visible={showDeleteConfirmation}
        title="Delete Medication?"
        message="Are you sure you want to remove this medication? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        isDangerous
        isLoading={isProcessing}
        onConfirm={confirmDeleteMedication}
        onCancel={() => {
          setShowDeleteConfirmation(false);
          setMedicationToDelete(null);
        }}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f5f7fb',
  },
  errorAlertContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e6edf5',
  },
  pageContent: {
    paddingBottom: 24,
  },
  pageContentGrow: {
    flexGrow: 1,
  },
  pageScrollView: {
    flex: 1,
  },
  pageContentWithKeyboard: {
    paddingBottom: 360,
  },
  patientHeader: {
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e6edf5',
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 16,
    zIndex: 3,
    boxShadow: '0 8px 24px rgba(15, 23, 42, 0.06)',
  },
  patientTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  patientAvatar: {
    height: 50,
    width: 50,
    borderRadius: 25,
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
  patientMain: {
    flex: 1,
  },
  patientName: {
    color: '#0f172a',
    fontSize: 19,
    fontWeight: '900',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  patientMeta: {
    color: '#64748b',
    fontSize: 13,
    fontWeight: '700',
  },
  metaDot: {
    color: '#94a3b8',
    fontSize: 13,
  },
  requestBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },
  requestBadgeLabel: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  consultInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 14,
  },
  timerCard: {
    minWidth: 104,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#dbeafe',
    backgroundColor: '#eff6ff',
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  timerLabel: {
    color: '#64748b',
    fontSize: 11,
    fontWeight: '800',
  },
  timerValue: {
    color: '#0f172a',
    fontSize: 17,
    fontWeight: '900',
    marginTop: 2,
  },
  videoPill: {
    borderRadius: 999,
    backgroundColor: '#eff6ff',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  videoPillText: {
    color: '#1d4ed8',
    fontSize: 12,
    fontWeight: '900',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  headerActionButton: {
    flex: 1,
  },
  tabsShell: {
    backgroundColor: '#f5f7fb',
    borderBottomWidth: 1,
    borderBottomColor: '#e6edf5',
    zIndex: 2,
  },
  content: {
    padding: 18,
    paddingBottom: 0,
    zIndex: 1,
  },
  chatSectionCard: {
    flex: 1,
    minHeight: 460,
  },
  chatSectionWrapper: {
    flex: 1,
    minHeight: 420,
  },
  groupTitle: {
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '900',
    marginTop: 8,
    marginBottom: 8,
  },
  paragraph: {
    color: '#334155',
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 10,
  },
  requestSummary: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#dbeafe',
    backgroundColor: '#eff6ff',
    padding: 14,
    marginBottom: 12,
  },
  requestSummaryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 8,
  },
  requestTitle: {
    color: '#0f172a',
    fontSize: 15,
    fontWeight: '900',
  },
  requestActions: {
    flexDirection: 'row',
    gap: 10,
  },
  requestButton: {
    flex: 1,
  },
  helperText: {
    color: '#64748b',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 12,
  },
  detailGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 10,
  },
  detailBox: {
    width: '47%',
    flexGrow: 1,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e6edf5',
    padding: 12,
  },
  detailLabel: {
    color: '#64748b',
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  detailValue: {
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '900',
    marginTop: 5,
  },
  smallAction: {
    minHeight: 38,
    paddingHorizontal: 10,
  },
  bottomConfirmButton: {
    width: '100%',
    marginTop: 6,
    minHeight: 48,
    borderRadius: 14,
  },
  prescriptionScreen: {
    gap: 14,
  },
  prescriptionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 12,
  },
  prescriptionHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    flexWrap: 'wrap',
    gap: 8,
  },
  prescriptionTitleGroup: {
    flex: 1,
    minWidth: 180,
  },
  prescriptionTitle: {
    color: '#0f172a',
    fontSize: 18,
    fontWeight: '900',
  },
  prescriptionSubtitle: {
    color: '#334155',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 3,
  },
  addMedicationButton: {
    minHeight: 38,
    borderRadius: 8,
    backgroundColor: '#030712',
    borderWidth: 1,
    borderColor: '#030712',
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  addMedicationPlus: {
    color: '#ffffff',
    fontSize: 18,
    lineHeight: 20,
    fontWeight: '500',
  },
  addMedicationText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '900',
  },
  medicationFormCard: {
    position: 'relative',
    zIndex: 1,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#ffffff',
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 16,
    gap: 10,
    boxShadow: '0 8px 20px rgba(15, 23, 42, 0.04)',
  },
  medicationFormCardActive: {
    zIndex: 30,
  },
  medicationFormHeader: {
    minHeight: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 18,
  },
  medicationFormTitle: {
    color: '#1d4ed8',
    fontSize: 14,
    fontWeight: '900',
  },
  medicationRemoveButton: {
    height: 32,
    width: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  medicationField: {
    width: '100%',
  },
  medicationFieldLabel: {
    color: '#020617',
    fontSize: 12,
    fontWeight: '900',
    marginBottom: 4,
  },
  medicationInput: {
    minHeight: 34,
    borderRadius: 8,
    backgroundColor: '#f1f1f4',
    paddingHorizontal: 12,
    color: '#0f172a',
    fontSize: 13,
  },
  medicationInlineRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  medicationHalfField: {
    flex: 1,
    minWidth: 0,
  },
  medicationDurationField: {
    width: '48%',
    minWidth: 140,
  },
  frequencyField: {
    position: 'relative',
    zIndex: 40,
  },
  frequencySelect: {
    minHeight: 34,
    borderRadius: 8,
    backgroundColor: '#f1f1f4',
    paddingLeft: 12,
    paddingRight: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  frequencySelectActive: {
    borderWidth: 1,
    borderColor: '#dbeafe',
    backgroundColor: '#f8fafc',
  },
  frequencySelectText: {
    flex: 1,
    color: '#0f172a',
    fontSize: 12,
    fontWeight: '700',
  },
  frequencySelectPlaceholder: {
    color: '#64748b',
  },
  frequencyChevron: {
    height: 14,
    width: 14,
    position: 'relative',
  },
  frequencyChevronLeft: {
    position: 'absolute',
    top: 6,
    left: 2,
    width: 6,
    height: 1.5,
    borderRadius: 1,
    backgroundColor: '#94a3b8',
    transform: [{ rotate: '45deg' }],
  },
  frequencyChevronRight: {
    position: 'absolute',
    top: 6,
    right: 2,
    width: 6,
    height: 1.5,
    borderRadius: 1,
    backgroundColor: '#94a3b8',
    transform: [{ rotate: '-45deg' }],
  },
  frequencyPickerOverlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    backgroundColor: 'rgba(15, 23, 42, 0.32)',
  },
  frequencyPickerBackdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  frequencyPickerPanel: {
    width: '100%',
    maxWidth: 390,
    maxHeight: '82%',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#dbeafe',
    backgroundColor: '#ffffff',
    padding: 14,
    boxShadow: '0 18px 42px rgba(15, 23, 42, 0.24)',
  },
  frequencyPickerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e6edf5',
  },
  frequencyPickerHeaderCopy: {
    flex: 1,
    minWidth: 0,
  },
  frequencyPickerTitle: {
    color: '#0f172a',
    fontSize: 18,
    lineHeight: 23,
    fontWeight: '900',
  },
  frequencyPickerSubtitle: {
    color: '#64748b',
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '800',
    marginTop: 1,
  },
  frequencyPickerClose: {
    height: 32,
    width: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#f8fafc',
  },
  frequencyPickerCloseIcon: {
    height: 16,
    width: 16,
    position: 'relative',
  },
  frequencyPickerCloseLine: {
    position: 'absolute',
    top: 7,
    left: 2,
    width: 12,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#334155',
  },
  frequencyPickerCloseLineLeft: {
    transform: [{ rotate: '45deg' }],
  },
  frequencyPickerCloseLineRight: {
    transform: [{ rotate: '-45deg' }],
  },
  frequencyPickerList: {
    marginTop: 10,
  },
  frequencyPickerListContent: {
    alignItems: 'stretch',
    gap: 6,
    paddingBottom: 2,
  },
  frequencyPickerOption: {
    minHeight: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#ffffff',
    paddingHorizontal: 11,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  frequencyPickerOptionSelected: {
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff',
    boxShadow: '0 6px 14px rgba(37, 99, 235, 0.1)',
  },
  frequencyPickerOptionMain: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  frequencyPickerAccent: {
    height: 18,
    width: 3,
    borderRadius: 999,
    backgroundColor: '#e2e8f0',
  },
  frequencyPickerAccentSelected: {
    backgroundColor: '#2563eb',
  },
  frequencyPickerOptionText: {
    flex: 1,
    color: '#0f172a',
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '800',
  },
  frequencyPickerOptionTextSelected: {
    color: '#1d4ed8',
    fontWeight: '900',
  },
  frequencyPickerCheck: {
    height: 20,
    width: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2563eb',
  },
  frequencyPickerCheckLine: {
    position: 'absolute',
    height: 2,
    borderRadius: 1,
    backgroundColor: '#ffffff',
  },
  frequencyPickerCheckShort: {
    width: 6,
    left: 5,
    top: 10,
    transform: [{ rotate: '45deg' }],
  },
  frequencyPickerCheckLong: {
    width: 10,
    right: 4,
    top: 8,
    transform: [{ rotate: '-45deg' }],
  },
  completeHistoryCard: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d9dee7',
    backgroundColor: '#ffffff',
    overflow: 'hidden',
  },
  completeHistoryHeader: {
    minHeight: 52,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
  },
  completeHistoryIcon: {
    height: 18,
    width: 18,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#2563eb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  completeHistoryIconText: {
    color: '#2563eb',
    fontSize: 10,
    fontWeight: '900',
  },
  completeHistoryTitle: {
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '900',
  },
  historySection: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 14,
  },
  historySectionTitle: {
    color: '#111827',
    fontSize: 12,
    fontWeight: '900',
    marginBottom: 8,
  },
  historyChipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  historyChip: {
    minHeight: 22,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#ffffff',
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyChipDanger: {
    borderColor: '#dc2626',
    backgroundColor: '#dc2626',
  },
  historyChipText: {
    color: '#111827',
    fontSize: 10,
    fontWeight: '800',
  },
  historyChipTextDanger: {
    color: '#ffffff',
  },
  allergySection: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#fca5a5',
    backgroundColor: '#fff1f2',
    marginHorizontal: 14,
    marginTop: 14,
    padding: 12,
  },
  allergyTitle: {
    color: '#dc2626',
  },
  historyField: {
    paddingHorizontal: 14,
    paddingTop: 12,
  },
  historyFieldCompact: {
    flex: 1,
    paddingHorizontal: 0,
  },
  historyFieldLabel: {
    color: '#111827',
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 6,
  },
  historyFieldBox: {
    minHeight: 44,
    borderRadius: 8,
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  historyFieldText: {
    color: '#334155',
    fontSize: 12,
    lineHeight: 17,
  },
  historyPlaceholderText: {
    color: '#6b7280',
  },
  socialHistoryGrid: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 14,
    paddingTop: 12,
  },
  historyEmptyText: {
    color: '#64748b',
    fontSize: 12,
    lineHeight: 17,
  },
  labRequestScreen: {
    gap: 22,
  },
  labIntro: {
    gap: 4,
  },
  labPageTitle: {
    color: '#0f172a',
    fontSize: 18,
    fontWeight: '900',
  },
  labPageSubtitle: {
    color: '#334155',
    fontSize: 13,
    lineHeight: 18,
  },
  labPanel: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#ffffff',
    padding: 14,
    gap: 16,
    boxShadow: '0 8px 20px rgba(15, 23, 42, 0.04)',
  },
  labPanelTitle: {
    color: '#0f172a',
    fontSize: 15,
    fontWeight: '900',
  },
  labTestsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    gap: 12,
  },
  labTestsColumn: {
    flex: 1,
    flexBasis: '46%',
    minWidth: 138,
    gap: 4,
  },
  labTestOption: {
    minHeight: 34,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    paddingVertical: 5,
  },
  labCheckbox: {
    height: 16,
    width: 16,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#f8fafc',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  labCheckboxSelected: {
    borderColor: '#020617',
    backgroundColor: '#020617',
  },
  labCheckMark: {
    height: 10,
    width: 10,
    position: 'relative',
  },
  labCheckLine: {
    position: 'absolute',
    borderRadius: 1,
    backgroundColor: '#ffffff',
  },
  labCheckShort: {
    height: 5,
    width: 2,
    left: 2,
    top: 4,
    transform: [{ rotate: '-45deg' }],
  },
  labCheckLong: {
    height: 9,
    width: 2,
    left: 6,
    top: 1,
    transform: [{ rotate: '45deg' }],
  },
  labOptionLabel: {
    flex: 1,
    color: '#0f172a',
    fontSize: 12,
    lineHeight: 17,
  },
  customTestRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  customTestInput: {
    flex: 1,
    minWidth: 0,
    minHeight: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    color: '#0f172a',
    fontSize: 13,
  },
  customTestButton: {
    minHeight: 44,
    borderRadius: 10,
    backgroundColor: '#030712',
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  customTestButtonText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '900',
  },
  selectedTestsList: {
    gap: 8,
  },
  selectedTestRow: {
    minHeight: 43,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
    borderRadius: 4,
    backgroundColor: '#eff6ff',
    paddingLeft: 8,
    paddingRight: 10,
    paddingVertical: 10,
  },
  selectedTestName: {
    flex: 1,
    color: '#0f172a',
    fontSize: 13,
    lineHeight: 18,
  },
  selectedTestRemove: {
    height: 32,
    width: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  labInstructionsInput: {
    minHeight: 96,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#f1f1f4',
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#0f172a',
    fontSize: 13,
    lineHeight: 18,
  },
  labInstructionsPreview: {
    minHeight: 76,
    borderRadius: 10,
    backgroundColor: '#f1f1f4',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  labInstructionsPreviewText: {
    color: '#0f172a',
    fontSize: 13,
    lineHeight: 18,
  },
  labInstructionsPlaceholderText: {
    color: '#64748b',
  },
  labInstructionsActions: {
    flexDirection: 'row',
    gap: 10,
  },
  labInstructionsButton: {
    flex: 1,
  },
  trashIcon: {
    height: 18,
    width: 18,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  trashHandle: {
    height: 2,
    width: 6,
    borderRadius: 1,
    backgroundColor: '#ef4444',
    marginBottom: 1,
  },
  trashLid: {
    height: 2,
    width: 13,
    borderRadius: 1,
    backgroundColor: '#ef4444',
    marginBottom: 1,
  },
  trashCan: {
    height: 12,
    width: 10,
    borderWidth: 1.5,
    borderTopWidth: 0,
    borderColor: '#ef4444',
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingTop: 2,
  },
  trashCanLine: {
    height: 7,
    width: 1,
    borderRadius: 1,
    backgroundColor: '#ef4444',
  },
  historyCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#ffffff',
    marginBottom: 12,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 12,
    elevation: 2,
  },
  historyDate: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 4,
  },
  historyDiagnosis: {
    color: '#0f172a',
    fontSize: 16,
    fontWeight: '900',
    marginBottom: 2,
  },
  historyMeta: {
    color: '#2563eb',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 10,
  },
  historySummary: {
    color: '#334155',
    fontSize: 14,
    lineHeight: 22,
  },
  certificateActionGroup: {
    marginTop: -6,
  },
  fieldWrapper: {
    marginBottom: 14,
  },
  fieldLabel: {
    color: '#0f172a',
    fontSize: 13,
    fontWeight: '900',
    marginBottom: 6,
  },
  fieldInput: {
    minHeight: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#f8fafc',
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#0f172a',
    fontSize: 14,
  },
  multilineInput: {
    minHeight: 100,
  },
  disabledInput: {
    backgroundColor: '#f1f1f4',
    color: '#64748b',
  },
  previewCard: {
    marginTop: 10,
    padding: 18,
    borderRadius: 16,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#cbd5e1',
    backgroundColor: '#f8fafc',
  },
  previewKicker: {
    color: '#64748b',
    fontSize: 11,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  previewTitle: {
    color: '#0f172a',
    fontSize: 18,
    fontWeight: '900',
    marginBottom: 8,
  },
  previewLine: {
    color: '#334155',
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 6,
  },
  prescriptionReviewContainer: {
    gap: 12,
  },
  prescriptionReviewCard: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#f8fafc',
    padding: 14,
  },
  prescriptionReviewTitle: {
    color: '#1d4ed8',
    fontSize: 16,
    fontWeight: '900',
    marginBottom: 8,
  },
  prescriptionReviewDetail: {
    color: '#334155',
    fontSize: 14,
    lineHeight: 22,
  },
  certificateButtonGroup: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 28,
  },
  certificateHalfButton: {
    flex: 1,
  },
  marginTopAction: {
    marginTop: 18,
  },
  documentPreviewCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#ffffff',
    overflow: 'hidden',
    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.05)',
  },
  documentHeader: {
    backgroundColor: '#f8fafc',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  documentKicker: {
    color: '#2563eb',
    fontSize: 11,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  documentTitle: {
    color: '#0f172a',
    fontSize: 18,
    fontWeight: '900',
  },
  documentBody: {
    padding: 18,
    gap: 16,
  },
  documentSection: {
    gap: 4,
  },
  documentSectionLabel: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  documentSectionText: {
    color: '#0f172a',
    fontSize: 15,
    lineHeight: 22,
  },
});
