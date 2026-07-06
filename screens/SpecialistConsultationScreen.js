import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import ActionButton from '../components/ActionButton';
import FormTextInput from '../components/FormTextInput';
import Header from '../components/Header';
import SectionCard from '../components/SectionCard';
import StatusBadge from '../components/StatusBadge';
import { specialistAppointmentApi } from '../services/appointmentApi';
import {
  formatValidationErrors,
  sanitizeInput,
  validateRequired,
  validateTextField,
} from '../utils/validationUtils';

const specialistMockPatientEndpointMap = {
  'GET /api/patients/:id': (specialistPatientId, specialistReferral) => {
    const specialistPatient = specialistReferral?.patient || {};
    const specialistHistory = specialistPatient.completeMedicalHistory || {};
    const specialistConsultationHistory = specialistPatient.consultationHistory || [];

    return {
      id: specialistPatientId || specialistPatient.id || specialistReferral?.id,
      referralReasons: [
        specialistReferral?.reason,
        specialistReferral?.clinicalQuestion,
        specialistReferral?.referralNote,
      ].filter(Boolean),
      historicalClinicalRecords: [
        specialistHistory.pastDiseases,
        specialistHistory.familyHistory,
        specialistHistory.surgeries,
        ...(specialistHistory.currentMedications || []).map(
          (specialistMedication) => `Medication: ${specialistMedication}`
        ),
        ...specialistConsultationHistory.map(
          (specialistEntry) =>
            `${specialistEntry.date || 'N/A'} - ${specialistEntry.department || 'General'}: ${specialistEntry.diagnosis || specialistEntry.summary || 'Prior consultation record'}`
        ),
      ].filter(Boolean),
      previousNotes: [
        specialistReferral?.specialistNotes?.soap?.subjective
          ? `SOAP Subjective: ${specialistReferral.specialistNotes.soap.subjective}`
          : '',
        specialistReferral?.specialistNotes?.soap?.objective
          ? `SOAP Objective: ${specialistReferral.specialistNotes.soap.objective}`
          : '',
        specialistReferral?.specialistNotes?.soap?.assessment
          ? `SOAP Assessment: ${specialistReferral.specialistNotes.soap.assessment}`
          : '',
        specialistReferral?.specialistNotes?.soap?.plan
          ? `SOAP Plan: ${specialistReferral.specialistNotes.soap.plan}`
          : '',
        specialistReferral?.specialistNotes?.clinicalFindings,
        specialistReferral?.specialistNotes?.specializedAssessment,
        specialistReferral?.specialistNotes?.treatmentPlan,
        specialistReferral?.specialistNotes?.priorNotesReview,
        specialistReferral?.specialistNotes?.advancedDiagnosis,
        specialistReferral?.specialistNotes?.diagnosticPlan,
        specialistReferral?.diagnosis,
        specialistReferral?.recommendations,
        specialistReferral?.referralFeedback,
      ].filter(Boolean),
    };
  },
};

function fetchSpecialistPatientSummary(specialistPatientId, specialistReferral) {
  return new Promise((resolve) => {
    const specialistResolver = specialistMockPatientEndpointMap['GET /api/patients/:id'];
    setTimeout(() => {
      resolve(specialistResolver(specialistPatientId, specialistReferral));
    }, 200);
  });
}

function validateSpecialistResultsForm(specialistResultsDraft) {
  const specialistErrors = {};

  const specialistSubjectiveValidation = validateRequired(
    specialistResultsDraft.subjective,
    'Subjective',
    4000
  );
  if (!specialistSubjectiveValidation.isValid) {
    specialistErrors.subjective = specialistSubjectiveValidation.error;
  }

  const specialistObjectiveValidation = validateRequired(
    specialistResultsDraft.objective,
    'Objective',
    4000
  );
  if (!specialistObjectiveValidation.isValid) {
    specialistErrors.objective = specialistObjectiveValidation.error;
  }

  const specialistAssessmentValidation = validateRequired(
    specialistResultsDraft.assessment,
    'Assessment',
    1000
  );
  if (!specialistAssessmentValidation.isValid) {
    specialistErrors.assessment = specialistAssessmentValidation.error;
  }

  const specialistPlanValidation = validateTextField(
    specialistResultsDraft.plan,
    'Plan',
    20,
    5000
  );
  if (!specialistPlanValidation.isValid) {
    specialistErrors.plan = specialistPlanValidation.error;
  }

  return specialistErrors;
}

export default function SpecialistConsultationScreen({
  specialist,
  referral,
  onUpdateReferral,
  onCompleteConsultation,
}) {
  const [appointmentPatientSummary, setAppointmentPatientSummary] = useState(null);
  const [appointmentSummaryLoading, setAppointmentSummaryLoading] = useState(true);
  const [appointmentSummaryError, setAppointmentSummaryError] = useState('');
  const [appointmentSubmitting, setAppointmentSubmitting] = useState(false);

  const [specialistResultsForm, setSpecialistResultsForm] = useState({
    subjective: referral.specialistNotes?.soap?.subjective || '',
    objective:
      referral.specialistNotes?.soap?.objective ||
      referral.specialistNotes?.clinicalFindings ||
      referral.specialistNotes?.priorNotesReview ||
      '',
    assessment:
      referral.specialistNotes?.soap?.assessment ||
      referral.diagnosis ||
      referral.specialistNotes?.specializedAssessment ||
      referral.specialistNotes?.advancedDiagnosis ||
      '',
    plan:
      referral.specialistNotes?.soap?.plan ||
      referral.referralFeedback ||
      referral.recommendations ||
      referral.specialistNotes?.treatmentPlan ||
      referral.specialistNotes?.diagnosticPlan ||
      '',
  });
  const [specialistResultsErrors, setSpecialistResultsErrors] = useState({});

  const specialistPatient = referral.patient || {};
  const appointmentIsCompleted = referral.consultationStatus === 'Completed';

  useEffect(() => {
    let appointmentIsMounted = true;
    setAppointmentSummaryLoading(true);
    setAppointmentSummaryError('');

    fetchSpecialistPatientSummary(specialistPatient.id, referral)
      .then((specialistSummary) => {
        if (!appointmentIsMounted) return;
        setAppointmentPatientSummary(specialistSummary);
      })
      .catch((specialistError) => {
        if (!appointmentIsMounted) return;
        setAppointmentSummaryError(specialistError.message || 'Unable to load patient summary.');
      })
      .finally(() => {
        if (!appointmentIsMounted) return;
        setAppointmentSummaryLoading(false);
      });

    return () => {
      appointmentIsMounted = false;
    };
  }, [specialistPatient.id, referral.id]);

  const specialistSummaryStateLabel = useMemo(() => {
    if (appointmentSummaryLoading) return 'Loading specialist summary...';
    if (appointmentSummaryError) return appointmentSummaryError;
    return '';
  }, [appointmentSummaryError, appointmentSummaryLoading]);

  const runAppointmentCompletionWorkflow = useCallback(async (appointmentId) => {
    try {
      await specialistAppointmentApi.updateAppointmentStatus(appointmentId, 'Completed');
    } catch (appointmentError) {
      Alert.alert(
        'Background Sync Failed',
        appointmentError.message || 'Unable to update appointment status in background workflow.'
      );
    }
  }, []);

  const handleSpecialistSubmit = useCallback(() => {
    const specialistSanitizedPayload = {
      subjective: sanitizeInput(specialistResultsForm.subjective),
      objective: sanitizeInput(specialistResultsForm.objective),
      assessment: sanitizeInput(specialistResultsForm.assessment),
      plan: sanitizeInput(specialistResultsForm.plan),
    };

    const specialistValidationErrors = validateSpecialistResultsForm(specialistSanitizedPayload);
    if (Object.keys(specialistValidationErrors).length > 0) {
      setSpecialistResultsErrors(specialistValidationErrors);
      Alert.alert('Validation Failed', formatValidationErrors(specialistValidationErrors));
      return;
    }

    setSpecialistResultsErrors({});
    setAppointmentSubmitting(true);

    onUpdateReferral(referral.id, (appointmentReferral) => ({
      ...appointmentReferral,
      specialistNotes: {
        ...(appointmentReferral.specialistNotes || {}),
        soap: specialistSanitizedPayload,
        clinicalFindings: specialistSanitizedPayload.objective,
        specializedAssessment: specialistSanitizedPayload.assessment,
        treatmentPlan: specialistSanitizedPayload.plan,
        priorNotesReview: specialistSanitizedPayload.objective,
        advancedDiagnosis: specialistSanitizedPayload.assessment,
        diagnosticPlan: specialistSanitizedPayload.plan,
      },
      diagnosis: specialistSanitizedPayload.assessment,
      recommendations: specialistSanitizedPayload.plan,
      referralFeedback: specialistSanitizedPayload.plan,
      consultationStatus: 'Completed',
      appointmentStatus: 'Completed',
      appointmentStatusColor: 'Green',
      completedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }));

    if (typeof onCompleteConsultation === 'function') {
      onCompleteConsultation(referral.id);
    }
    runAppointmentCompletionWorkflow(referral.id);
    setAppointmentSubmitting(false);
  }, [
    onCompleteConsultation,
    onUpdateReferral,
    referral.id,
    runAppointmentCompletionWorkflow,
    specialistResultsForm,
  ]);

  return (
    <View style={styles.screen}>
      <Header doctor={specialist} eyebrow="Specialist Consultation Results" />

      <View style={styles.patientBanner}>
        <View style={styles.patientInfo}>
          <Text style={styles.patientName}>{specialistPatient.name || 'Unknown Patient'}</Text>
          <Text style={styles.patientMeta}>
            {specialistPatient.age || 'N/A'} yrs - {specialistPatient.gender || 'N/A'} -{' '}
            {referral.referralNumber || referral.id}
          </Text>
        </View>
        <StatusBadge status={referral.consultationStatus} compact />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.container}
      >
        <ScrollView contentContainerStyle={styles.content}>
          <SectionCard
            title="Patient Medical Summary"
            subtitle="Incoming referral reasons, historical clinical records, and previous notes"
            style={styles.panel}
          >
            {specialistSummaryStateLabel ? (
              <Text style={styles.mutedText}>{specialistSummaryStateLabel}</Text>
            ) : (
              <>
                <Text style={styles.subheading}>Incoming Referral Reasons</Text>
                {(appointmentPatientSummary?.referralReasons || []).map((specialistReason, index) => (
                  <Text key={`reason-${index}`} style={styles.listItem}>
                    - {specialistReason}
                  </Text>
                ))}

                <Text style={[styles.subheading, styles.sectionGap]}>Historical Clinical Records</Text>
                {(appointmentPatientSummary?.historicalClinicalRecords || []).map(
                  (specialistRecord, index) => (
                    <Text key={`record-${index}`} style={styles.listItem}>
                      - {specialistRecord}
                    </Text>
                  )
                )}

                <Text style={[styles.subheading, styles.sectionGap]}>Previous Notes</Text>
                {(appointmentPatientSummary?.previousNotes || []).length > 0 ? (
                  (appointmentPatientSummary?.previousNotes || []).map((specialistNote, index) => (
                    <Text key={`note-${index}`} style={styles.listItem}>
                      - {specialistNote}
                    </Text>
                  ))
                ) : (
                  <Text style={styles.mutedText}>No previous specialist notes available.</Text>
                )}
              </>
            )}
          </SectionCard>

          <SectionCard
            title="Specialist Consultation Results Form"
            subtitle="Document SOAP (Subjective, Objective, Assessment, Plan) and share specialist disposition"
            style={styles.panel}
          >
            <FormTextInput
              label="Subjective (S)"
              placeholder="Chief complaint and key symptoms reported by the patient..."
              value={specialistResultsForm.subjective}
              onChangeText={(specialistText) => {
                setSpecialistResultsForm((previousValues) => ({
                  ...previousValues,
                  subjective: specialistText,
                }));
                if (specialistResultsErrors.subjective) {
                  setSpecialistResultsErrors((previousErrors) => ({
                    ...previousErrors,
                    subjective: '',
                  }));
                }
              }}
              error={specialistResultsErrors.subjective}
              multiline
              maxLength={4000}
              required
              editable={!appointmentIsCompleted && !appointmentSubmitting}
            />

            <FormTextInput
              label="Objective (O)"
              placeholder="Specialist examination findings, diagnostics, and measurable data..."
              value={specialistResultsForm.objective}
              onChangeText={(specialistText) => {
                setSpecialistResultsForm((previousValues) => ({
                  ...previousValues,
                  objective: specialistText,
                }));
                if (specialistResultsErrors.objective) {
                  setSpecialistResultsErrors((previousErrors) => ({
                    ...previousErrors,
                    objective: '',
                  }));
                }
              }}
              error={specialistResultsErrors.objective}
              multiline
              maxLength={4000}
              required
              editable={!appointmentIsCompleted && !appointmentSubmitting}
            />

            <FormTextInput
              label="Assessment (A)"
              placeholder="Final specialized diagnosis and clinical impression..."
              value={specialistResultsForm.assessment}
              onChangeText={(specialistText) => {
                setSpecialistResultsForm((previousValues) => ({
                  ...previousValues,
                  assessment: specialistText,
                }));
                if (specialistResultsErrors.assessment) {
                  setSpecialistResultsErrors((previousErrors) => ({
                    ...previousErrors,
                    assessment: '',
                  }));
                }
              }}
              error={specialistResultsErrors.assessment}
              multiline
              maxLength={1000}
              required
              editable={!appointmentIsCompleted && !appointmentSubmitting}
            />

            <FormTextInput
              label="Plan (P)"
              placeholder="Treatment recommendations, medications, and specialist follow-up plan..."
              value={specialistResultsForm.plan}
              onChangeText={(specialistText) => {
                setSpecialistResultsForm((previousValues) => ({
                  ...previousValues,
                  plan: specialistText,
                }));
                if (specialistResultsErrors.plan) {
                  setSpecialistResultsErrors((previousErrors) => ({
                    ...previousErrors,
                    plan: '',
                  }));
                }
              }}
              error={specialistResultsErrors.plan}
              multiline
              maxLength={5000}
              required
              editable={!appointmentIsCompleted && !appointmentSubmitting}
            />

            <ActionButton
              title={
                appointmentSubmitting
                  ? 'Submitting SOAP Consultation...'
                  : 'Submit SOAP Consultation'
              }
              onPress={handleSpecialistSubmit}
              tone="success"
              disabled={appointmentIsCompleted || appointmentSubmitting}
            />
          </SectionCard>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f5f7fb',
  },
  patientBanner: {
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e6edf5',
    paddingHorizontal: 18,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  patientInfo: {
    flex: 1,
  },
  patientName: {
    color: '#0f172a',
    fontSize: 16,
    fontWeight: '900',
  },
  patientMeta: {
    color: '#64748b',
    fontSize: 12,
    marginTop: 2,
  },
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 28,
  },
  panel: {
    minHeight: 260,
  },
  subheading: {
    color: '#0f172a',
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 8,
  },
  sectionGap: {
    marginTop: 12,
  },
  listItem: {
    color: '#334155',
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 4,
  },
  mutedText: {
    color: '#64748b',
    fontSize: 13,
    lineHeight: 20,
  },
});
