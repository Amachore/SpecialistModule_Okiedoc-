import React, { useMemo, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { mockPatients } from './data/mockPatients';
import {
  APPOINTMENT_STATUS_COLOR_MAP,
  getMockAppointmentsResponse,
} from './data/mockAppointments';
import { specialistCredentialMap, specialistProfiles } from './data/mockSpecialists';
import LoginScreen from './screens/LoginScreen';
import DashboardScreen from './screens/DashboardScreen';
import AssignedPatientsScreen from './screens/AssignedPatientsScreen';
import PatientConsultationScreen from './screens/PatientConsultationScreen';
import ReferralsScreen from './screens/ReferralsScreen';
import ProfileScreen from './screens/ProfileScreen';
// Specialist Module Screens — Lopez
import SpecialistDashboardScreen from './screens/SpecialistDashboardScreen';
import SpecialistReferralQueueScreen from './screens/SpecialistReferralQueueScreen';
import SpecialistConsultationScreen from './screens/SpecialistConsultationScreen';
import SpecialistScheduleScreen from './screens/SpecialistScheduleScreen';
import BottomTabBar from './components/BottomTabBar';
import EmptyState from './components/EmptyState';
import { apiConfig, doctorDashboardApi } from './services/api';
import { specialistAppointmentApi } from './services/appointmentApi';
import { specialistApi } from './services/specialistApi';
import { clearAuthToken, setAuthToken } from './services/authStorage';
import { sanitizeInput } from './utils/validationUtils';

// ── Specialist Module Config ────────────────────────────────────────────────
const SPECIALIST_ROLES = [
  'Specialist',
  'Cardiology',
  'Cardiologist',
  'Dermatologist',
  'Pediatrician',
  'Neurologist',
  'Specialist - Cardiology',
];

const ENFORCED_SPECIALIST_NAME = 'Dr. Vaughn Uriel Balane';
const ENFORCED_SPECIALIST_EMAIL = 'specialist.balane@hqclinic.ph';

/** Bottom tab definitions for the Specialist Workflow */
const specialistTabsDef = [
  { key: 'dashboard', label: 'Dashboard', shortLabel: 'Dashboard', icon: 'view-dashboard-outline' },
  { key: 'sp_referrals', label: 'Referrals', shortLabel: 'Referrals', icon: 'inbox-arrow-down-outline' },
  { key: 'sp_consultation', label: 'Consult', shortLabel: 'Consult', icon: 'clipboard-pulse-outline' },
  { key: 'sp_schedule', label: 'Schedule', shortLabel: 'Schedule', icon: 'calendar-month-outline' },
  { key: 'profile', label: 'Profile', shortLabel: 'Profile', icon: 'account-circle-outline' },
];
// ── End Specialist Module Config ────────────────────────────────────────────

const initialDoctor = {
  name: ENFORCED_SPECIALIST_NAME,
  firstName: 'Vaughn Uriel',
  lastName: 'Balane',
  initials: 'VB',
  role: 'Specialist - Cardiology',
  specialty: 'Cardiology',
  hospital: 'OKIEDOC+ Heart Institute',
  clinicFacility: 'OKIEDOC+ Heart Institute',
  contact: '+63 917 222 3344',
  mobileNumber: '+63 917 222 3344',
  email: ENFORCED_SPECIALIST_EMAIL,
  licenseNumber: 'MD-2021-12345',
  status: 'Available',
  accountStatus: 'Active',        
  availability: [
    { id: 'weekday', day: 'Monday - Friday', hours: '8:00 AM - 5:00 PM', active: true },
    { id: 'saturday', day: 'Saturday', hours: '9:00 AM - 1:00 PM', active: true },
    { id: 'sunday', day: 'Sunday', hours: 'Closed', active: false },
  ],
};

const emptyDoctor = {
  id: 'doctor-empty',
  name: 'Dr. Sarah Empty',
  firstName: 'Sarah',
  lastName: 'Empty',
  initials: 'SE',
  role: 'Specialist - Cardiology',
  specialty: 'Cardiology',
  hospital: 'MediCare Queue Clinic',
  clinicFacility: 'MediCare Queue Clinic',
  contact: '+63 917 000 0000',
  mobileNumber: '+63 917 000 0000',
  email: 'empty@hqclinic.ph',
  licenseNumber: 'MD-2024-99999',
  status: 'Available',
  accountStatus: 'Active',
  availability: [
    { id: 'weekday', day: 'Monday - Friday', hours: '8:00 AM - 5:00 PM', active: true },
    { id: 'saturday', day: 'Saturday', hours: '9:00 AM - 1:00 PM', active: true },
    { id: 'sunday', day: 'Sunday', hours: 'Closed', active: false },
  ],
};

function resolveSpecialistQueueKey(specialty = '') {
  return String(specialty).replace(/^Specialist\s*-\s*/i, '').trim();
}

function makeSystemMessage(text) {
  return {
    id: `sys-${Date.now()}-${Math.round(Math.random() * 1000)}`,
    type: 'system',
    text,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
}

function makeConsultationHistoryEntry(patient, doctor) {
  const diagnosis = patient.soapNotes.assessment || 'Specialist consultation';
  const summary =
    patient.soapNotes.plan ||
    patient.soapNotes.subjective ||
    patient.complaint ||
    'Consultation completed by the specialist.';

  return {
    id: `hist-${Date.now()}-${Math.round(Math.random() * 1000)}`,
    date: new Date().toISOString().slice(0, 10),
    doctor: doctor.name,
    department: doctor.specialty,
    diagnosis,
    summary,
  };
}

function persistApiCall(apiPromise, actionLabel) {
  apiPromise.catch((error) => {
    console.warn(`${actionLabel} API sync failed: ${error.message}`);
  });
}

function getInitials(name) {
  return String(name || '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

function mapAppointmentStatusToReferralStatus(status) {
  return APPOINTMENT_STATUS_COLOR_MAP[status] ? status : 'Pending';
}

function mapAppointmentStatusToConsultationStatus(status) {
  return APPOINTMENT_STATUS_COLOR_MAP[status] ? status : 'Pending';
}

function formatTimeFromIso(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return 'TBD';
  }

  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function buildReferralFromAppointment(appointment, index) {
  const patientDetails = appointment.patientDetails || {};
  const patientName = patientDetails.name || appointment.patientName || 'Unknown Patient';
  const specialtyCategory = appointment.specialtyCategory || appointment.department || 'Cardiology';
  const queueNumber = appointment.queueNumber || appointment.referralNumber || patientDetails.queueNumber || `SP-REF-${String(index + 1).padStart(3, '0')}`;
  const consultationType = appointment.consultationType || appointment.appointmentType || patientDetails.consultationType || 'Video Consultation';
  const medicalHistory = Array.isArray(patientDetails.medicalHistory) ? patientDetails.medicalHistory : [];
  const allergies = Array.isArray(patientDetails.allergies) ? patientDetails.allergies : [];
  const vitalSigns = patientDetails.vitalSigns || {};
  const completeMedicalHistory = patientDetails.completeMedicalHistory || appointment.completeMedicalHistory || {
    activeDiseases: medicalHistory,
    allergies,
    pastDiseases: medicalHistory.join('; ') || 'Not specified.',
    familyHistory: 'Not specified.',
    socialHistory: {
      smoking: 'Not specified',
      drinking: 'Not specified',
      lifestyleNotes: 'Not specified',
    },
    surgeries: 'Not specified.',
    currentMedications: Array.isArray(patientDetails.currentMedications) ? patientDetails.currentMedications : [],
  };
  const scheduleSource = appointment.appointmentDate || appointment.createdAt || '';
  const referralReason = appointment.reasonForConsultation || appointment.specialistNotes || '';
  const completedSoap = appointment.specialistFinalNotes
    ? {
        subjective: patientDetails.complaint || referralReason || '',
        objective: appointment.specialistFinalNotes.specialistClinicalFindings || '',
        assessment: appointment.specialistFinalNotes.specializedDiagnosis || '',
        plan: appointment.specialistFinalNotes.recommendationsToReferrer || '',
      }
    : {
        subjective: '',
        objective: '',
        assessment: '',
        plan: '',
      };
  return {
    id: appointment.id,
    appointmentId: appointment.id,
    referralNumber: queueNumber,
    queueNumber,
    status: mapAppointmentStatusToReferralStatus(appointment.status),
    appointmentStatus: appointment.status,
    appointmentStatusColor: APPOINTMENT_STATUS_COLOR_MAP[appointment.status],
    urgency: appointment.urgencyLevel || 'Normal',
    department: specialtyCategory,
    consultationType,
    appointmentType: consultationType,
    scheduledDate: String(scheduleSource || '').slice(0, 10),
    scheduledTime: formatTimeFromIso(scheduleSource),
    acceptedAt:
      appointment.status === 'Approved' || appointment.status === 'Completed'
        ? formatTimeFromIso(scheduleSource)
        : '',
    consultationStatus: mapAppointmentStatusToConsultationStatus(appointment.status),
    completedAt:
      appointment.status === 'Completed'
        ? formatTimeFromIso(scheduleSource)
        : undefined,
    resultsPending: appointment.status !== 'Completed',
    referringDoctor: appointment.referringDoctorName || appointment.referringDoctor || 'Referring Physician',
    referringDepartment: appointment.referringDepartment || 'General Medicine',
    referringFacility: appointment.referringFacility || 'OKIEDOC+ Referral Network',
    clinicalQuestion: `${specialtyCategory} specialist evaluation requested.`,
    reason: referralReason,
    referralNote: referralReason,
    rejectionNote:
      appointment.status === 'Cancelled' ? 'Appointment was cancelled before specialist consultation.' : '',
    specialistNotes: {
      soap: completedSoap,
      clinicalFindings:
        appointment.specialistFinalNotes?.specialistClinicalFindings || referralReason,
      specializedAssessment:
        appointment.specialistFinalNotes?.specializedDiagnosis || '',
      treatmentPlan:
        appointment.specialistFinalNotes?.recommendationsToReferrer || '',
      priorNotesReview: referralReason,
      advancedDiagnosis:
        appointment.specialistFinalNotes?.specializedDiagnosis || '',
      diagnosticPlan:
        appointment.specialistFinalNotes?.recommendationsToReferrer || '',
    },
    diagnosis: appointment.specialistFinalNotes?.specializedDiagnosis || '',
    recommendations:
      appointment.specialistFinalNotes?.recommendationsToReferrer || '',
    referralFeedback:
      appointment.specialistFinalNotes?.recommendationsToReferrer || '',
    supportingResults: [],
    patientName,
    patientAge: patientDetails.age ?? null,
    patientGender: patientDetails.gender || 'Not specified',
    patientBloodType: patientDetails.bloodType || 'Not specified',
    patientContact: patientDetails.contact || 'Not specified',
    patientContactNumber: patientDetails.contactNumber || patientDetails.contact || 'Not specified',
    allergies,
    medicalHistory,
    patient: {
      id: patientDetails.id || appointment.patientId || `patient-${appointment.id}`,
      name: patientName,
      initials: patientDetails.initials || getInitials(patientName),
      age: patientDetails.age ?? null,
      gender: patientDetails.gender || 'Not specified',
      bloodType: patientDetails.bloodType || 'Not specified',
      contact: patientDetails.contact || 'Not specified',
      contactNumber: patientDetails.contactNumber || patientDetails.contact || 'Not specified',
      specialty: patientDetails.specialty || specialtyCategory,
      complaint: patientDetails.complaint || referralReason,
      allergies,
      medicalHistory,
      consultationType,
      queueNumber,
      vitalSigns: {
        bloodPressure: vitalSigns.bloodPressure || 'Not available',
        heartRate: vitalSigns.heartRate || 'Not available',
        temperature: vitalSigns.temperature || 'Not available',
        oxygenSaturation: vitalSigns.oxygenSaturation || 'Not available',
      },
      completeMedicalHistory,
      consultationHistory: Array.isArray(patientDetails.consultationHistory)
        ? patientDetails.consultationHistory
        : [],
      triagedTime: patientDetails.triagedTime || '',
      nurseNotes: patientDetails.nurseNotes || '',
      soapNotes: patientDetails.soapNotes || undefined,
      prescriptions: Array.isArray(patientDetails.prescriptions) ? patientDetails.prescriptions : [],
      labRequests: Array.isArray(patientDetails.labRequests) ? patientDetails.labRequests : [],
      medicalCertificates: Array.isArray(patientDetails.medicalCertificates)
        ? patientDetails.medicalCertificates
        : [],
      messages: Array.isArray(patientDetails.messages) ? patientDetails.messages : [],
      requestDecisionNote: patientDetails.requestDecisionNote || '',
      consultationRequestStatus: patientDetails.consultationRequestStatus || appointment.status,
    },
  };
}

function mapReferralStatusToAppointmentStatus(status, consultationStatus) {
  if (APPOINTMENT_STATUS_COLOR_MAP[consultationStatus]) {
    return consultationStatus;
  }
  if (APPOINTMENT_STATUS_COLOR_MAP[status]) {
    return status;
  }
  return 'Pending';
}

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [doctor, setDoctor] = useState(initialDoctor);
  const [patients, setPatients] = useState(mockPatients);
  const [selectedPatientId, setSelectedPatientId] = useState(mockPatients[0].id);
  const [consultationSegment, setConsultationSegment] = useState('info');

  // ── Specialist Module State (Lopez) ────────────────────────────────────────
  const [referralQueue, setReferralQueue] = useState([]);
  const [selectedReferralId, setSelectedReferralId] = useState(null);
  const [specialistAppointments, setSpecialistAppointments] = useState([]);
  // ── End Specialist Module State ────────────────────────────────────────────

  const selectedPatient = useMemo(() => {
    return patients.find((patient) => patient.id === selectedPatientId) || patients[0];
  }, [patients, selectedPatientId]);

  /** True when the logged-in user is a specialist (Cardiologist/Dermatologist/Pediatrician/Neurologist) */
  const isSpecialist = useMemo(() => {
    const role = String(doctor.role || '').trim();
    const specialty = String(doctor.specialty || '').trim();
    return (
      SPECIALIST_ROLES.includes(specialty) ||
      SPECIALIST_ROLES.includes(role) ||
      role.startsWith('Specialist - ') ||
      specialty.startsWith('Specialist - ')
    );
  }, [doctor.role, doctor.specialty]);

  const selectedReferral = useMemo(() => {
    return (
      referralQueue.find((r) => r.id === selectedReferralId) ||
      referralQueue.find((r) => r.status === 'Approved') ||
      referralQueue[0] ||
      null
    );
  }, [referralQueue, selectedReferralId]);

  const handleLogin = async (identifier, password) => {
    const normalizedId = identifier.toLowerCase().trim();

    try {
      // ── Specialist Module: Specialist auth via /api/specialist/auth/login ──
      const specialistKey = specialistCredentialMap[normalizedId];

      if (specialistKey) {
        const specialistSession = await specialistApi.login({ identifier: normalizedId, password });
        await setAuthToken(specialistSession?.token || '');

        const fallbackSpecialistProfile = specialistProfiles[specialistKey];
        const specialistProfile = {
          ...fallbackSpecialistProfile,
          ...(specialistSession?.specialist || {}),
          name: ENFORCED_SPECIALIST_NAME,
          email: ENFORCED_SPECIALIST_EMAIL,
          specialtyCategories:
            specialistSession?.specialist?.specialtyCategories ||
            fallbackSpecialistProfile?.specialtyCategories ||
            [],
        };

        let appointments;
        try {
          appointments = await specialistAppointmentApi.listAppointments();
        } catch (appointmentsError) {
          console.warn(`Appointments API failed: ${appointmentsError.message}`);
          appointments = getMockAppointmentsResponse();
        }

        const scopedAppointments = appointments.filter((appointment) => {
          const appointmentCategory = appointment.specialtyCategory || appointment.department;
          const normalizedSpecialty = resolveSpecialistQueueKey(specialistProfile.specialty);
          return (
            specialistProfile.specialtyCategories?.includes(appointmentCategory) ||
            appointmentCategory === specialistProfile.specialty ||
            appointmentCategory === normalizedSpecialty
          );
        });
        const specialistAppointmentSource = scopedAppointments.length > 0 ? scopedAppointments : appointments;
        const mappedQueue = specialistAppointmentSource.map(buildReferralFromAppointment);
        const queue = mappedQueue;
        const approvedReferral = queue.find((r) => r.status === 'Approved');

        setDoctor(specialistProfile);
        setSpecialistAppointments(specialistAppointmentSource);
        setReferralQueue(queue);
        setSelectedReferralId(approvedReferral ? approvedReferral.id : (queue[0]?.id || null));
        setActiveTab('dashboard');
        setIsLoggedIn(true);
        return;
      }
      // ── End Specialist Module login ───────────────────────────────────────

      // DEMO: Intercept empty account login for the professor
      if (normalizedId === 'empty@hqclinic.ph') {
        await clearAuthToken();
        setDoctor(emptyDoctor);
        setPatients([]);
        setSelectedPatientId(null);
        setSpecialistAppointments([]);
        setActiveTab('dashboard');
        setIsLoggedIn(true);
        return;
      }

      const session = await doctorDashboardApi.login({ identifier, password });
      await setAuthToken(session?.token || '');
      const nextPatients = session.patients && session.patients.length > 0 ? session.patients : mockPatients;

      setDoctor(session.doctor || initialDoctor);
      setPatients(nextPatients);
      setSelectedPatientId(nextPatients[0].id);
      setActiveTab('dashboard');
      setIsLoggedIn(true);
    } catch (error) {
      console.warn(`Login API failed: ${error.message}`);
      await clearAuthToken();
      throw new Error(error.message || `Unable to sign in. Please verify credentials and API at ${apiConfig.baseUrl}.`);
    }
  };

  const updatePatient = (patientId, updater) => {
    let updatedPatient = null;
    const nextPatients = patients.map((patient) => {
      if (patient.id !== patientId) {
        return patient;
      }

      updatedPatient = typeof updater === 'function' ? updater(patient) : { ...patient, ...updater };
      return updatedPatient;
    });

    setPatients(nextPatients);

    if (updatedPatient) {
      persistApiCall(doctorDashboardApi.updatePatient(patientId, updatedPatient), 'Patient update');
    }
  };

  const updatePatientStatus = (patientId, status, extraPatch = {}) => {
    if (status === 'In Consultation') {
      setSelectedPatientId(patientId);
    }

    const changedPatients = [];

    const nextPatients = patients.map((patient) => {
      if (status === 'In Consultation' && patient.id !== patientId && patient.status === 'In Consultation') {
        const movedPatient = {
          ...patient,
          status: 'Waiting',
          messages: [
            ...patient.messages,
            makeSystemMessage('Consultation status moved back to Waiting.'),
          ],
        };
        changedPatients.push(movedPatient);
        return movedPatient;
      }

      if (patient.id !== patientId) {
        return patient;
      }

      const requestStatus =
        extraPatch.consultationRequestStatus ||
        (status === 'In Consultation' || status === 'Completed'
          ? 'Approved'
          : patient.consultationRequestStatus);

      const nextPatient = {
        ...patient,
        ...extraPatch,
        status,
        consultationRequestStatus: requestStatus,
        consultationHistory:
          status === 'Completed' && patient.status !== 'Completed'
            ? [...patient.consultationHistory, makeConsultationHistoryEntry(patient, doctor)]
            : patient.consultationHistory,
        messages: [
          ...patient.messages,
          makeSystemMessage(`Consultation status updated to ${status}.`),
        ],
      };
      changedPatients.push(nextPatient);
      return nextPatient;
    });

    setPatients(nextPatients);

    changedPatients.forEach((patient) => {
      persistApiCall(doctorDashboardApi.updatePatientStatus(patient.id, patient), 'Patient status update');
    });
  };

  const selectPatient = (patientId, segment = 'info') => {
    setSelectedPatientId(patientId);
    setConsultationSegment(segment);
    setActiveTab('consultation');
  };

  const openRecords = (patientId = selectedPatient.id) => {
    setSelectedPatientId(patientId);
    setConsultationSegment('records');
    setActiveTab('records');
  };

  const openReferrals = (patientId = selectedPatient.id) => {
    setSelectedPatientId(patientId);
    setActiveTab('referrals');
  };

  const completeConsultation = (patientId = selectedPatient.id) => {
    updatePatientStatus(patientId, 'Completed');
    Alert.alert('Consultation completed', 'The patient has been marked completed.');
  };

  const updateDoctor = (patch) => {
    const updatedDoctor = typeof patch === 'function' ? patch(doctor) : { ...doctor, ...patch };

    setDoctor(updatedDoctor);

    if (updatedDoctor) {
      persistApiCall(doctorDashboardApi.updateDoctorProfile(updatedDoctor), 'Doctor profile update');
    }
  };

  // ── Specialist Module State Management (Lopez) ────────────────────────────

  /** Immutable update for a referral in the queue; syncs to /api/specialist/* */
  const updateReferral = (referralId, updater) => {
    let updatedReferral = null;
    const nextQueue = referralQueue.map((ref) => {
      if (ref.id !== referralId) return ref;
      const nextReferral = typeof updater === 'function' ? updater(ref) : { ...ref, ...updater };
      const appointmentStatus = mapReferralStatusToAppointmentStatus(
        nextReferral.status,
        nextReferral.consultationStatus
      );
      updatedReferral = {
        ...nextReferral,
        appointmentStatus,
        appointmentStatusColor: APPOINTMENT_STATUS_COLOR_MAP[appointmentStatus],
      };
      return updatedReferral;
    });
    setReferralQueue(nextQueue);

    if (updatedReferral) {
      setSpecialistAppointments((prev) =>
        prev.map((appointment) => {
          if (appointment.id !== referralId) {
            return appointment;
          }

          const status = mapReferralStatusToAppointmentStatus(
            updatedReferral.status,
            updatedReferral.consultationStatus
          );

          return {
            ...appointment,
            status,
            statusColor: APPOINTMENT_STATUS_COLOR_MAP[status],
            specialistNotes:
              updatedReferral.specialistNotes?.soap?.objective ||
              updatedReferral.specialistNotes?.clinicalFindings ||
              updatedReferral.specialistNotes?.priorNotesReview ||
              updatedReferral.reason ||
              appointment.specialistNotes,
          };
        })
      );
      persistApiCall(
        specialistApi.updateConsultationNotes(referralId, updatedReferral.specialistNotes || {}),
        'Specialist notes sync'
      );
    }
  };

  const rejectReferral = async (referralId, rejectionNote) => {
    const sanitizedNote = sanitizeInput(rejectionNote);
    await specialistUpdateAppointmentStatus(referralId, 'Cancelled', sanitizedNote);
  };

  const specialistUpdateAppointmentStatus = async (appointmentId, nextStatus, refusalReason = '') => {
    const referralRecord = referralQueue.find(
      (referral) => referral.id === appointmentId || referral.appointmentId === appointmentId
    );
    const resolvedReferralId = referralRecord?.id || appointmentId;
    
    // Map appointment status to consultation status for the specialist API
    const consultationStatus = mapAppointmentStatusToConsultationStatus(nextStatus);
    await specialistApi.updateConsultationStatus(resolvedReferralId, consultationStatus, refusalReason);

    const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const mappedReferralStatus = mapAppointmentStatusToReferralStatus(nextStatus);
    const mappedConsultationStatus = mapAppointmentStatusToConsultationStatus(nextStatus);

    setSpecialistAppointments((prev) =>
      prev.map((appointment) =>
        appointment.id === referralRecord?.appointmentId || appointment.id === resolvedReferralId
          ? {
              ...appointment,
              status: nextStatus,
              statusColor: APPOINTMENT_STATUS_COLOR_MAP[nextStatus],
              refusalReason: nextStatus === 'Cancelled' ? refusalReason : '',
            }
          : appointment
      )
    );

    setReferralQueue((prev) => {
      const updatedQueue = prev.map((referral) => {
        if (referral.id !== appointmentId && referral.appointmentId !== referralRecord?.appointmentId && referral.id !== resolvedReferralId) {
          return referral;
        }

        return {
          ...referral,
          status: mappedReferralStatus,
          consultationStatus: mappedConsultationStatus,
          appointmentStatus: nextStatus,
          appointmentStatusColor: APPOINTMENT_STATUS_COLOR_MAP[nextStatus],
          acceptedAt:
            nextStatus === 'Approved'
              ? referral.acceptedAt || nowLabel
              : referral.acceptedAt,
          completedAt: nextStatus === 'Completed' ? nowLabel : referral.completedAt,
          rejectionNote: nextStatus === 'Cancelled' ? refusalReason : referral.rejectionNote,
        };
      });

      // When rejecting/cancelling a referral, select an approved referral if one exists
      if (nextStatus === 'Cancelled') {
        const approvedReferral = updatedQueue.find((r) => r.status === 'Approved');
        if (approvedReferral) {
          setSelectedReferralId(approvedReferral.id);
          return updatedQueue;
        }
      }

      // Otherwise, select the updated referral (for accept/complete actions)
      setSelectedReferralId(referralRecord?.id || appointmentId);
      return updatedQueue;
    });
  };

  const acceptReferral = async (referralId) => {
    await specialistUpdateAppointmentStatus(referralId, 'Approved');
  };

  const hydrateAppointmentDetail = (appointmentId) => {
    const referralRecord = referralQueue.find(
      (referral) => referral.id === appointmentId || referral.appointmentId === appointmentId
    );
    const resolvedAppointmentId = referralRecord?.appointmentId || referralRecord?.id || appointmentId;
    specialistAppointmentApi
      .getAppointment(resolvedAppointmentId)
      .then((appointment) => {
        if (!appointment) {
          console.warn(`Appointment detail not found for ID: ${resolvedAppointmentId}`);
          return;
        }

        setSpecialistAppointments((prev) =>
          prev.map((item) => (item.id === appointment.id ? { ...item, ...appointment } : item))
        );
      })
      .catch((error) => {
        console.warn(`Appointment detail API failed: ${error.message}`);
      });
  };

  const submitSpecialistConsultationResult = async (referralId, completionPayload = {}) => {
    const referralRecord = referralQueue.find(
      (referral) => referral.id === referralId || referral.appointmentId === referralId
    );
    const resolvedReferralId = referralRecord?.id || referralId;
    const resolvedAppointmentId = referralRecord?.appointmentId || referralRecord?.id || referralId;

    const specialistClinicalFindings = sanitizeInput(
      completionPayload.specialistFinalNotes?.specialistClinicalFindings ||
        completionPayload.specialistNotes?.soap?.objective ||
        completionPayload.specialistNotes?.clinicalFindings ||
        ''
    );
    const specializedDiagnosis = sanitizeInput(
      completionPayload.specialistFinalNotes?.specializedDiagnosis ||
        completionPayload.diagnosis ||
        completionPayload.specialistNotes?.soap?.assessment ||
        ''
    );
    const recommendationsToReferrer = sanitizeInput(
      completionPayload.specialistFinalNotes?.recommendationsToReferrer ||
        completionPayload.recommendations ||
        completionPayload.specialistNotes?.soap?.plan ||
        ''
    );

    if (!specialistClinicalFindings || !specializedDiagnosis || !recommendationsToReferrer) {
      throw new Error(
        'Specialist completion requires clinical findings, specialized diagnosis, and recommendations to referrer.'
      );
    }

    const specialistNotes = completionPayload.specialistNotes || {};
    const specialistSoap = specialistNotes.soap || {};
    const specialistNotesPayload = {
      soap: {
        subjective: sanitizeInput(specialistSoap.subjective || ''),
        objective: sanitizeInput(specialistSoap.objective || ''),
        assessment: sanitizeInput(specialistSoap.assessment || ''),
        plan: sanitizeInput(specialistSoap.plan || ''),
      },
      clinicalFindings: sanitizeInput(specialistNotes.clinicalFindings || specialistClinicalFindings),
      specializedAssessment: sanitizeInput(specialistNotes.specializedAssessment || specializedDiagnosis),
      treatmentPlan: sanitizeInput(specialistNotes.treatmentPlan || recommendationsToReferrer),
      priorNotesReview: sanitizeInput(specialistNotes.priorNotesReview || ''),
      advancedDiagnosis: sanitizeInput(specialistNotes.advancedDiagnosis || specializedDiagnosis),
      diagnosticPlan: sanitizeInput(specialistNotes.diagnosticPlan || recommendationsToReferrer),
    };

    const specialistResultsPayload = {
      diagnosis: specializedDiagnosis,
      recommendations: recommendationsToReferrer,
      referralFeedback: sanitizeInput(
        completionPayload.referralFeedback || completionPayload.recommendations || recommendationsToReferrer
      ),
    };

    const completionNotesPayload = {
      specialistClinicalFindings,
      specializedDiagnosis,
      recommendationsToReferrer,
    };

    await Promise.all([
      specialistApi.updateConsultationNotes(resolvedReferralId, specialistNotesPayload),
      specialistApi.updateConsultationResults(resolvedReferralId, specialistResultsPayload),
      specialistApi.updateConsultationStatus(resolvedReferralId, 'Completed'),
    ]);

    const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const nowIso = new Date().toISOString();

    setSpecialistAppointments((prev) =>
      prev.map((appointment) =>
        appointment.id === resolvedAppointmentId
          ? {
              ...appointment,
              status: 'Completed',
              statusColor: APPOINTMENT_STATUS_COLOR_MAP.Completed,
              specialistFinalNotes: completionNotesPayload,
              updatedAt: nowIso,
              completedAt: nowIso,
            }
          : appointment
      )
    );

    setReferralQueue((prev) =>
      prev.map((referral) => {
        if (referral.id !== resolvedReferralId && referral.appointmentId !== resolvedAppointmentId) {
          return referral;
        }

        return {
          ...referral,
          status: 'Completed',
          consultationStatus: 'Completed',
          appointmentStatus: 'Completed',
          appointmentStatusColor: APPOINTMENT_STATUS_COLOR_MAP.Completed,
          completedAt: nowLabel,
          resultsPending: false,
          specialistNotes: {
            ...(referral.specialistNotes || {}),
            ...specialistNotesPayload,
          },
          diagnosis: specialistResultsPayload.diagnosis,
          recommendations: specialistResultsPayload.recommendations,
          referralFeedback: specialistResultsPayload.referralFeedback,
          requestDecisionNote:
            'Consultation completed with specialist recommendations sent to the referrer.',
        };
      })
    );

    setSelectedReferralId(resolvedReferralId);
    Alert.alert('Specialist consultation result submitted', 'Specialist consultation result has been submitted successfully.');
  };

  // ── End Specialist Module State Management ────────────────────────────────

  const renderScreen = () => {
    if (!isLoggedIn) {
      return <LoginScreen onLogin={handleLogin} />;
    }

    // ── Specialist Module Routing (Lopez) ──────────────────────────────────
    if (isSpecialist) {
      if (activeTab === 'sp_referrals') {
        return (
          <SpecialistReferralQueueScreen
            specialist={doctor}
            referralQueue={referralQueue}
            selectedReferralId={selectedReferral?.id}
            onSelectReferral={(id) => {
              hydrateAppointmentDetail(id);
              setSelectedReferralId(id);
              setActiveTab('sp_consultation');
            }}
            onAcceptReferral={acceptReferral}
            onRejectReferral={rejectReferral}
          />
        );
      }

      if (activeTab === 'sp_consultation') {
        if (!selectedReferral || selectedReferral.status !== 'Approved') {
          return (
            <View style={{ flex: 1, backgroundColor: '#f5f7fb', padding: 20, justifyContent: 'center' }}>
              <EmptyState
                title="No Active Consultation"
                subtitle="Approve a referral from the Referrals tab to start a specialist consultation."
              />
            </View>
          );
        }
        return (
          <SpecialistConsultationScreen
            specialist={doctor}
            referral={selectedReferral}
            onUpdateReferral={updateReferral}
            onSubmitSpecialistConsultationResult={submitSpecialistConsultationResult}
          />
        );
      }

      if (activeTab === 'sp_schedule') {
        return (
          <SpecialistScheduleScreen
            specialist={doctor}
            onUpdateSpecialist={updateDoctor}
          />
        );
      }

      if (activeTab === 'profile') {
        return (
          <ProfileScreen
            doctor={doctor}
            onUpdateDoctor={updateDoctor}
            onLogout={() => {
              clearAuthToken().catch((error) => {
                console.warn(`Token clear failed: ${error.message}`);
              });
              setIsLoggedIn(false);
              setReferralQueue([]);
              setSelectedReferralId(null);
              setSpecialistAppointments([]);
            }}
          />
        );
      }

      // Default specialist tab: dashboard
      return (
        <SpecialistDashboardScreen
          specialist={doctor}
          referralQueue={referralQueue}
          appointments={specialistAppointments}
          onSpecialistAppointmentStatusChange={specialistUpdateAppointmentStatus}
          currentReferral={selectedReferral}
          onOpenReferralQueue={() => setActiveTab('sp_referrals')}
          onOpenConsultation={() => {
            if (selectedReferral?.status === 'Approved') {
              setActiveTab('sp_consultation');
            } else {
              setActiveTab('sp_referrals');
            }
          }}
          onOpenSchedule={() => setActiveTab('sp_schedule')}
        />
      );
    }
    // ── End Specialist Module Routing ──────────────────────────────────────

    if (activeTab === 'assigned') {
      return (
        <AssignedPatientsScreen
          doctor={doctor}
          patients={patients}
          selectedPatientId={selectedPatient?.id}
          onSelectPatient={selectPatient}
          onUpdateStatus={updatePatientStatus}
        />
      );
    }

    // Safe guard for tabs that require an active patient when the queue is completely empty
    if (!selectedPatient && (activeTab === 'consultation' || activeTab === 'records' || activeTab === 'referrals')) {
      return (
        <View style={{ flex: 1, backgroundColor: '#f5f7fb', padding: 20, justifyContent: 'center' }}>
          <EmptyState title="No Patient Selected" subtitle="Please go to the Queue tab to select a patient." />
        </View>
      );
    }

    if (activeTab === 'consultation' || activeTab === 'records') {
      return (
        <PatientConsultationScreen
          doctor={doctor}
          patient={selectedPatient}
          initialSegment={activeTab === 'records' ? 'records' : consultationSegment}
          onSegmentChange={setConsultationSegment}
          onUpdatePatient={updatePatient}
          onUpdatePatientStatus={updatePatientStatus}
          onCompleteConsultation={completeConsultation}
        />
      );
    }

    if (activeTab === 'referrals') {
      return (
        <ReferralsScreen
          patients={patients}
          patient={selectedPatient}
          onSelectPatient={(id) => setSelectedPatientId(id)}
          onUpdatePatient={updatePatient}
        />
      );
    }

    if (activeTab === 'profile') {
      return (
        <ProfileScreen
          doctor={doctor}
          onUpdateDoctor={updateDoctor}
          onLogout={() => {
            clearAuthToken().catch((error) => {
              console.warn(`Token clear failed: ${error.message}`);
            });
            setIsLoggedIn(false);
          }}
        />
      );
    }

    return (
      <DashboardScreen
        doctor={doctor}
        patients={patients}
        currentPatient={selectedPatient}
        onOpenAssigned={() => setActiveTab('assigned')}
        onOpenConsultation={() => selectedPatient && selectPatient(selectedPatient.id, 'info')}
        onOpenRecords={() => selectedPatient && openRecords(selectedPatient.id)}
        onOpenReferrals={() => selectedPatient && openReferrals(selectedPatient.id)}
      />
    );
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="dark" />
        <View style={styles.appShell}>
          <View style={styles.screenArea}>{renderScreen()}</View>
          {isLoggedIn ? (
            <BottomTabBar
              activeTab={activeTab}
              onTabPress={setActiveTab}
              tabs={isSpecialist ? specialistTabsDef : undefined}
            />
          ) : null}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f7fb',
  },
  appShell: {
    flex: 1,
    backgroundColor: '#f5f7fb',
  },
  screenArea: {
    flex: 1,
    overflow: 'hidden',
  },
});
