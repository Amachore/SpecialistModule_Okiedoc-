/**
 * OKIEDOC+ Specialist Module — Backend In-Memory Store
 * Module Author: Lopez (Specialist Workflow)
 *
 * Mirrors the architecture of store.js for the doctor module.
 * Manages specialist profiles and referral queue state for the /api/specialist/* namespace.
 */

const specialist = {
  id: 'specialist-balane-1',
  name: 'Dr. Vaughn Uriel Balane',
  firstName: 'Vaughn Uriel',
  lastName: 'Balane',
  initials: 'VB',
  specialty: 'Cardiology',
  department: 'Cardiology',
  hospital: 'OKIEDOC+ Heart & Vascular Center',
  clinicFacility: 'OKIEDOC+ Heart & Vascular Center',
  contact: '+63 917 111 2222',
  mobileNumber: '+63 917 111 2222',
  email: 'specialist.balane@hqclinic.ph',
  licenseNumber: 'SP-CARD-2026-014',
  status: 'Available',
  accountStatus: 'Active',
  directBookingsEnabled: true,
  availability: [
    { id: 'weekday', day: 'Monday - Friday', hours: '9:00 AM - 5:00 PM', active: true },
    { id: 'saturday', day: 'Saturday', hours: '9:00 AM - 12:00 PM', active: true },
    { id: 'sunday', day: 'Sunday', hours: 'Closed', active: false },
  ],
};

const referralQueue = [
  {
    id: 'ref-cardio-001',
    referralNumber: 'REF-C-001',
    status: 'Accepted',
    urgency: 'Urgent',
    department: 'Cardiology',
    referringDoctor: 'Dr. Adrian Reyes',
    referringDepartment: 'General Medicine',
    referringFacility: 'MediCare Queue Clinic',
    reason:
      'Persistent chest pain radiating to the left arm with elevated troponin levels and new ST changes on ECG.',
    acceptedAt: '09:15 AM',
    rejectionNote: '',
    consultationStatus: 'In Progress',
    specialistNotes: {
      soap: {
        subjective: '',
        objective: '',
        assessment: '',
        plan: '',
      },
      clinicalFindings: '',
      specializedAssessment: '',
      treatmentPlan: '',
      priorNotesReview: '',
      advancedDiagnosis: '',
      diagnosticPlan: '',
    },
    diagnosis: '',
    recommendations: '',
    referralFeedback: '',
    patient: {
      id: 'p-cardio-1',
      name: 'Maria Santos',
      initials: 'MS',
      age: 34,
      gender: 'Female',
      bloodType: 'O+',
      contact: '+63 912 345 6789',
      complaint: 'Persistent chest pain for 3 days radiating to left arm',
      allergies: ['Penicillin', 'Peanuts'],
      medicalHistory: ['Hypertension (2020)', 'Appendectomy (2018)'],
      vitalSigns: {
        bloodPressure: '148/92 mmHg',
        heartRate: '102 bpm',
        temperature: '37.1 C',
        oxygenSaturation: '96%',
      },
      completeMedicalHistory: {
        activeDiseases: ['Hypertension'],
        allergies: ['Penicillin', 'Peanuts'],
        pastDiseases:
          'Hypertension diagnosed in 2020. Recurrent tension headaches noted in prior visits.',
        familyHistory: 'Father died of myocardial infarction at age 58. Mother has type 2 diabetes.',
        socialHistory: {
          smoking: 'Non-smoker',
          drinking: 'Occasional',
          lifestyleNotes: 'Works night shifts. High-stress environment. Limited physical activity.',
        },
        surgeries: 'Appendectomy in 2018 without reported complications.',
        currentMedications: ['Amlodipine 5 mg - Once daily'],
      },
      consultationHistory: [
        {
          id: 'hist-c1',
          date: '2026-04-12',
          doctor: 'Dr. Elena Cruz',
          department: 'General Medicine',
          diagnosis: 'Tension headache',
          summary: 'Advised hydration, rest, and follow-up if headache worsened.',
        },
      ],
      nurseNotes:
        'ECG shows ST elevation. Troponin I elevated at 2.4 ng/mL. O2 given at 2 L/min via nasal cannula.',
    },
  },
  {
    id: 'ref-cardio-002',
    referralNumber: 'REF-C-002',
    status: 'Pending',
    urgency: 'Urgent',
    department: 'Cardiology',
    referringDoctor: 'Dr. Celia Tan',
    referringDepartment: 'Internal Medicine',
    referringFacility: 'MediCare Queue Clinic',
    reason:
      'Poorly controlled hypertension with new ECG changes showing left ventricular hypertrophy.',
    acceptedAt: '',
    rejectionNote: '',
    consultationStatus: 'Pending',
    specialistNotes: {
      soap: {
        subjective: '',
        objective: '',
        assessment: '',
        plan: '',
      },
      clinicalFindings: '',
      specializedAssessment: '',
      treatmentPlan: '',
      priorNotesReview: '',
      advancedDiagnosis: '',
      diagnosticPlan: '',
    },
    diagnosis: '',
    recommendations: '',
    referralFeedback: '',
    patient: {
      id: 'p-cardio-2',
      name: 'Roberto Lim',
      initials: 'RL',
      age: 58,
      gender: 'Male',
      bloodType: 'A-',
      contact: '+63 918 456 7890',
      complaint: 'Uncontrolled blood pressure and exertional dyspnea',
      allergies: ['Aspirin'],
      medicalHistory: ['Hypertension (2015)', 'Type 2 Diabetes (2018)', 'Hyperlipidemia (2019)'],
      vitalSigns: {
        bloodPressure: '172/106 mmHg',
        heartRate: '88 bpm',
        temperature: '36.9 C',
        oxygenSaturation: '95%',
      },
      completeMedicalHistory: {
        activeDiseases: ['Hypertension', 'Diabetes', 'Hyperlipidemia'],
        allergies: ['Aspirin'],
        pastDiseases: 'Hypertension since 2015. Type 2 diabetes since 2018. Hyperlipidemia since 2019.',
        familyHistory: 'Father had stroke. Brother has ischemic heart disease.',
        socialHistory: {
          smoking: 'Former smoker (20 pack-years, quit 2010)',
          drinking: 'Rare',
          lifestyleNotes: 'Sedentary lifestyle. Truck driver. Low-sodium diet compliance poor.',
        },
        surgeries: 'No previous surgeries.',
        currentMedications: [
          'Losartan 100 mg - Once daily',
          'Amlodipine 10 mg - Once daily',
          'Metformin 1000 mg - Twice daily',
          'Atorvastatin 40 mg - Once nightly',
        ],
      },
      consultationHistory: [],
      nurseNotes:
        'BP consistently elevated on home monitoring (160-180 systolic). Patient reports morning headaches.',
    },
  },
];

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function makeId(prefix) {
  return `${prefix}-${Date.now()}-${Math.round(Math.random() * 1000)}`;
}

function findReferral(id) {
  return referralQueue.find((ref) => ref.id === id);
}

function requireReferral(id) {
  const ref = findReferral(id);
  if (!ref) {
    const error = new Error('Referral not found');
    error.statusCode = 404;
    throw error;
  }
  return ref;
}

function getReferralSummary() {
  const total = referralQueue.length;
  const pending = referralQueue.filter((r) => r.status === 'Pending').length;
  const accepted = referralQueue.filter((r) => r.status === 'Accepted').length;
  const rejected = referralQueue.filter((r) => r.status === 'Rejected').length;
  const inProgress = referralQueue.filter((r) => r.consultationStatus === 'In Progress').length;
  const completed = referralQueue.filter((r) => r.consultationStatus === 'Completed').length;

  return { total, pending, accepted, rejected, inProgress, completed };
}

module.exports = {
  clone,
  makeId,

  getBootstrap() {
    return clone({ specialist, referralQueue, summary: getReferralSummary() });
  },

  getSummary() {
    return getReferralSummary();
  },

  getSpecialist() {
    return clone(specialist);
  },

  updateSpecialist(patch) {
    Object.assign(specialist, patch);
    return clone(specialist);
  },

  listReferrals(status) {
    const records =
      status && status !== 'ALL'
        ? referralQueue.filter((ref) => ref.status === status)
        : referralQueue;
    return clone(records);
  },

  getReferral(id) {
    return clone(requireReferral(id));
  },

  acceptReferral(id) {
    const ref = requireReferral(id);
    if (ref.status !== 'Pending') {
      const error = new Error('Referral is not in Pending status');
      error.statusCode = 400;
      throw error;
    }
    ref.status = 'Accepted';
    ref.consultationStatus = 'In Progress';
    ref.acceptedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return clone(ref);
  },

  rejectReferral(id, rejectionNote) {
    const ref = requireReferral(id);
    if (ref.status !== 'Pending') {
      const error = new Error('Referral is not in Pending status');
      error.statusCode = 400;
      throw error;
    }
    ref.status = 'Rejected';
    ref.consultationStatus = 'Cancelled';
    ref.rejectionNote = rejectionNote || '';
    ref.rejectedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return clone(ref);
  },

  updateConsultationNotes(id, notes) {
    const ref = requireReferral(id);
    ref.specialistNotes = { ...ref.specialistNotes, ...notes };
    return clone(ref);
  },

  updateConsultationResults(id, results) {
    const ref = requireReferral(id);
    if (results.diagnosis !== undefined) ref.diagnosis = results.diagnosis;
    if (results.recommendations !== undefined) ref.recommendations = results.recommendations;
    if (results.referralFeedback !== undefined) ref.referralFeedback = results.referralFeedback;
    return clone(ref);
  },

  updateConsultationStatus(id, consultationStatus) {
    const ref = requireReferral(id);
    const allowed = ['In Progress', 'Completed', 'Cancelled'];
    if (!allowed.includes(consultationStatus)) {
      const error = new Error(`Invalid consultationStatus. Must be one of: ${allowed.join(', ')}`);
      error.statusCode = 400;
      throw error;
    }
    ref.consultationStatus = consultationStatus;
    if (consultationStatus === 'Completed') {
      ref.completedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return clone(ref);
  },

  updateSchedule(patch) {
    if (patch.availability !== undefined) specialist.availability = patch.availability;
    if (patch.directBookingsEnabled !== undefined) {
      specialist.directBookingsEnabled = patch.directBookingsEnabled;
    }
    return clone({
      availability: specialist.availability,
      directBookingsEnabled: specialist.directBookingsEnabled,
    });
  },
};
