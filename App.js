import React, { useMemo, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { mockPatients } from './data/mockPatients';
import {
  APPOINTMENT_STATUS_COLOR_MAP,
  getMockAppointmentsResponse,
} from './data/mockAppointments';
import { mockReferralQueues } from './data/mockReferrals';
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
  directBookingsEnabled: true,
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
  directBookingsEnabled: true,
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
  if (status === 'Approved' || status === 'Completed') {
    return 'Accepted';
  }
  if (status === 'Cancelled') {
    return 'Rejected';
  }
  return 'Pending';
}

function mapAppointmentStatusToConsultationStatus(status) {
  if (status === 'Approved') {
    return 'In Progress';
  }
  if (status === 'Completed') {
    return 'Completed';
  }
  if (status === 'Cancelled') {
    return 'Cancelled';
  }
  return 'Pending';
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
  const patientName = appointment.patientDetails?.name || 'Unknown Patient';
  const specialtyCategory = appointment.specialtyCategory || 'Cardiology';
  const medicalHistory = appointment.patientDetails?.medicalHistory || [];
  return {
    id: appointment.id,
    referralNumber: `SP-REF-${String(index + 1).padStart(3, '0')}`,
    status: mapAppointmentStatusToReferralStatus(appointment.status),
    appointmentStatus: appointment.status,
    appointmentStatusColor: APPOINTMENT_STATUS_COLOR_MAP[appointment.status],
    urgency: appointment.urgencyLevel || 'Normal',
    department: specialtyCategory,
    scheduledDate: String(appointment.appointmentDate || '').slice(0, 10),
    scheduledTime: formatTimeFromIso(appointment.appointmentDate),
    acceptedAt:
      appointment.status === 'Approved' || appointment.status === 'Completed'
        ? formatTimeFromIso(appointment.appointmentDate)
        : '',
    consultationStatus: mapAppointmentStatusToConsultationStatus(appointment.status),
    completedAt:
      appointment.status === 'Completed'
        ? formatTimeFromIso(appointment.appointmentDate)
        : undefined,
    resultsPending: appointment.status !== 'Completed',
    referringDoctor: appointment.referringDoctorName,
    referringDepartment: 'General Medicine',
    referringFacility: 'OKIEDOC+ Referral Network',
    clinicalQuestion: `${specialtyCategory} specialist evaluation requested.`,
    reason: appointment.specialistNotes,
    referralNote: appointment.specialistNotes,
    rejectionNote:
      appointment.status === 'Cancelled' ? 'Appointment was cancelled before specialist consultation.' : '',
    specialistNotes: {
      soap: {
        subjective: '',
        objective: '',
        assessment: '',
        plan: '',
      },
      clinicalFindings: appointment.specialistNotes || '',
      specializedAssessment: '',
      treatmentPlan: '',
      priorNotesReview: appointment.specialistNotes || '',
      advancedDiagnosis: '',
      diagnosticPlan: '',
    },
    diagnosis: '',
    recommendations: '',
    referralFeedback: '',
    supportingResults: [],
    patient: {
      id: `patient-${appointment.id}`,
      name: patientName,
      initials: getInitials(patientName),
      age: appointment.patientDetails?.age ?? null,
      gender: appointment.patientDetails?.gender || 'Not specified',
      bloodType: 'Unknown',
      contact: 'Not provided',
      complaint: appointment.specialistNotes,
      allergies: [],
      medicalHistory,
      vitalSigns: {
        bloodPressure: 'Not available',
        heartRate: 'Not available',
        temperature: 'Not available',
        oxygenSaturation: 'Not available',
      },
      completeMedicalHistory: {
        activeDiseases: medicalHistory,
        allergies: [],
        pastDiseases: medicalHistory.join('; ') || 'No documented history.',
        familyHistory: 'Not provided.',
        socialHistory: {
          smoking: 'Unknown',
          drinking: 'Unknown',
          lifestyleNotes: 'No social history documented.',
        },
        surgeries: 'No surgeries documented.',
        currentMedications: [],
      },
      consultationHistory: [],
    },
  };
}

function mapReferralStatusToAppointmentStatus(status, consultationStatus) {
  if (consultationStatus === 'Completed') {
    return 'Completed';
  }
  if (consultationStatus === 'Cancelled' || status === 'Rejected') {
    return 'Cancelled';
  }
  if (status === 'Accepted') {
    return 'Approved';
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
  const [isReferralModalOpen, setIsReferralModalOpen] = useState(false);

  // ── Specialist Module State (Lopez) ────────────────────────────────────────
  const [referralQueue, setReferralQueue] = useState([]);
  const [selectedReferralId, setSelectedReferralId] = useState(null);
  const [specialistAppointments, setSpecialistAppointments] = useState([]);
  // ── End Specialist Module State ────────────────────────────────────────────

  const selectedPatient = useMemo(() => {
    return patients.find((patient) => patient.id === selectedPatientId) || patients[0];
  }, [patients, selectedPatientId]);

  /** True when the logged-in user is a specialist (Cardiologist/Dermatologist/Pediatrician/Neurologist) */
  const isSpecialist = useMemo(
    () =>
      SPECIALIST_ROLES.includes(doctor.specialty) ||
      String(doctor.specialty || '').startsWith('Specialist - '),
    [doctor.specialty]
  );

  const selectedReferral = useMemo(() => {
    return (
      referralQueue.find((r) => r.id === selectedReferralId) ||
      referralQueue.find((r) => r.status === 'Accepted') ||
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
        const specialistReferrals = specialistSession?.referralQueue || [];

        let appointments;
        try {
          appointments = await specialistAppointmentApi.listAppointments();
        } catch (appointmentsError) {
          console.warn(`Appointments API failed: ${appointmentsError.message}`);
          appointments = getMockAppointmentsResponse();
        }

        const scopedAppointments = appointments.filter((appointment) =>
          specialistProfile.specialtyCategories?.includes(appointment.specialtyCategory)
        );
        const mappedQueue = scopedAppointments.map(buildReferralFromAppointment);
        const specialistQueueKey = resolveSpecialistQueueKey(specialistProfile.specialty);
        const queue =
          specialistReferrals.length > 0
            ? specialistReferrals
            : mappedQueue.length > 0
              ? mappedQueue
              : mockReferralQueues[specialistQueueKey] || [];
        const acceptedReferral = queue.find((r) => r.status === 'Accepted');

        setDoctor(specialistProfile);
        setSpecialistAppointments(scopedAppointments);
        setReferralQueue(queue);
        setSelectedReferralId(acceptedReferral ? acceptedReferral.id : (queue[0]?.id || null));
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

  const acceptReferral = (referralId) => {
    updateReferral(referralId, (ref) => ({
      ...ref,
      status: 'Accepted',
      consultationStatus: 'In Progress',
      acceptedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }));
    setSelectedReferralId(referralId);
    persistApiCall(specialistApi.acceptReferral(referralId), 'Accept referral');
  };

  const rejectReferral = (referralId, rejectionNote) => {
    const sanitizedNote = sanitizeInput(rejectionNote);
    updateReferral(referralId, (ref) => ({
      ...ref,
      status: 'Rejected',
      consultationStatus: 'Cancelled',
      rejectionNote: sanitizedNote,
      rejectedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }));
    persistApiCall(specialistApi.rejectReferral(referralId, sanitizedNote), 'Reject referral');
  };

  const specialistUpdateAppointmentStatus = async (appointmentId, nextStatus, refusalReason = '') => {
    const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const mappedReferralStatus = mapAppointmentStatusToReferralStatus(nextStatus);
    const mappedConsultationStatus = mapAppointmentStatusToConsultationStatus(nextStatus);

    setSpecialistAppointments((prev) =>
      prev.map((appointment) =>
        appointment.id === appointmentId
          ? {
              ...appointment,
              status: nextStatus,
              statusColor: APPOINTMENT_STATUS_COLOR_MAP[nextStatus],
              refusalReason: nextStatus === 'Cancelled' ? refusalReason : '',
            }
          : appointment
      )
    );

    setReferralQueue((prev) =>
      prev.map((referral) => {
        if (referral.id !== appointmentId) {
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
      })
    );

    persistApiCall(
      specialistAppointmentApi.updateAppointmentStatus(appointmentId, nextStatus),
      'Appointment status update'
    );
  };

  const hydrateAppointmentDetail = (appointmentId) => {
    specialistAppointmentApi
      .getAppointment(appointmentId)
      .then((appointment) => {
        if (!appointment) {
          console.warn(`Appointment detail not found for ID: ${appointmentId}`);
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

  const completeSpecialistConsultation = (referralId) => {
    updateReferral(referralId, (ref) => ({
      ...ref,
      consultationStatus: 'Completed',
      completedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }));
    persistApiCall(
      specialistApi.updateConsultationStatus(referralId, 'Completed'),
      'Complete specialist consultation'
    );
    Alert.alert('Consultation Completed', 'The specialist consultation has been marked as completed.');
  };

  const cancelSpecialistConsultation = (referralId) => {
    updateReferral(referralId, (ref) => ({
      ...ref,
      consultationStatus: 'Cancelled',
    }));
    persistApiCall(
      specialistApi.updateConsultationStatus(referralId, 'Cancelled'),
      'Cancel specialist consultation'
    );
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
        if (!selectedReferral || selectedReferral.status !== 'Accepted') {
          return (
            <View style={{ flex: 1, backgroundColor: '#f5f7fb', padding: 20, justifyContent: 'center' }}>
              <EmptyState
                title="No Active Consultation"
                subtitle="Accept a referral from the Referrals tab to start a specialist consultation."
              />
            </View>
          );
        }
        return (
          <SpecialistConsultationScreen
            specialist={doctor}
            referral={selectedReferral}
            onUpdateReferral={updateReferral}
            onCompleteConsultation={completeSpecialistConsultation}
            onCancelConsultation={cancelSpecialistConsultation}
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
            if (selectedReferral?.status === 'Accepted') {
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
          doctor={doctor}
          patients={patients}
          patient={selectedPatient}
          onSelectPatient={(id) => setSelectedPatientId(id)}
          onUpdatePatient={updatePatient}
          onReferralModalVisibleChange={setIsReferralModalOpen}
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
          {isLoggedIn && !isReferralModalOpen ? (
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
