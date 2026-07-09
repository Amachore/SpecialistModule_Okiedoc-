const { sanitizeInput } = require('../middleware/validation');
const {
  SPECIALIST_NAME,
  SPECIALIST_DEPARTMENTS,
  APPOINTMENT_STATUSES,
} = require('./specialistConfig');
const seedData = require('../../database.json');

const specialistRoster = SPECIALIST_DEPARTMENTS.map((department, index) => ({
  id: `balane-${department.toLowerCase()}`,
  specialistName: SPECIALIST_NAME,
  department,
  role: 'Specialist',
  licenseNumber: `SP-BALANE-2026-00${index + 1}`,
}));

const appointments = [
  {
    id: 'appt-cardio-adv-001',
    patientId: 'patient-001',
    patientName: 'Miguel Santos',
    careProviderRole: 'Specialist',
    assignedSpecialist: SPECIALIST_NAME,
    department: 'Cardiology',
    specialtyCategory: 'Cardiology',
    queueNumber: 'SP-REF-001',
    consultationType: 'Video Consultation',
    urgencyLevel: 'Emergency',
    referringDoctorName: 'Dr. Vaughn Uriel Balane',
    referringDepartment: 'Cardiovascular Services',
    referringFacility: 'OKIEDOC+ Heart Institute',
    reasonForConsultation: 'Escalated chest pain with abnormal ECG from referring physician.',
    specialistNotes:
      'Escalated chest pain with abnormal ECG from referring physician. Needs urgent cardiology assessment for possible acute coronary syndrome versus ischemia-triggered arrhythmia.',
    patientDetails: {
      id: 'patient-001',
      name: 'Miguel Santos',
      initials: 'MS',
      age: 58,
      gender: 'Male',
      bloodType: 'A+',
      contact: '+63 917 444 2201',
      contactNumber: '+63 917 444 2201',
      specialty: 'Cardiology',
      consultationType: 'Video Consultation',
      queueNumber: 'SP-REF-001',
      triagedTime: '08:35 AM',
      complaint: 'Escalated chest pain with abnormal ECG from referring physician.',
      nurseNotes:
        'Patient reports intermittent crushing chest pain radiating to the left arm since early morning. Referring ECG shows new T-wave inversion in V4-V6. Pain improved from 8/10 to 5/10 after rest. SpO2 stable on room air.',
      vitalSigns: {
        bloodPressure: '146/92 mmHg',
        heartRate: '104 bpm',
        temperature: '36.9 C',
        oxygenSaturation: '97%',
      },
      allergies: ['Peanuts'],
      medicalHistory: [
        'Paroxysmal atrial fibrillation (2023)',
        'Hypertension (2018)',
        'Type 2 Diabetes Mellitus (2020)',
      ],
      completeMedicalHistory: {
        activeDiseases: ['Paroxysmal atrial fibrillation', 'Hypertension', 'Type 2 Diabetes Mellitus'],
        allergies: ['Peanuts'],
        pastDiseases:
          'Paroxysmal atrial fibrillation diagnosed in 2023. Hypertension since 2018. Type 2 diabetes since 2020.',
        familyHistory: 'Father had ischemic heart disease. Mother has hypertension.',
        socialHistory: {
          smoking: 'Former smoker',
          drinking: 'Occasional',
          lifestyleNotes:
            'Retired sales manager. Walks 20 minutes most mornings but recently reports fatigue during exertion.',
        },
        surgeries: 'Electrical cardioversion in 2024 without complications.',
        currentMedications: [
          'Metoprolol 50 mg - Twice daily',
          'Metformin 500 mg - Twice daily',
          'Losartan 50 mg - Once daily',
          'Atorvastatin 20 mg - Once nightly',
        ],
      },
      consultationHistory: [
        {
          id: 'hist-cardio-001',
          date: '2026-06-11',
          doctor: 'Dr. Nina Velasco',
          department: 'Internal Medicine',
          diagnosis: 'Paroxysmal atrial fibrillation with exertional chest discomfort',
          summary:
            'Adjusted beta-blocker dosing and advised urgent return if chest pain, dizziness, or prolonged palpitations recurred.',
        },
        {
          id: 'hist-cardio-002',
          date: '2026-03-22',
          doctor: 'Dr. Ramon Lee',
          department: 'Cardiology',
          diagnosis: 'Hypertension and diabetes follow-up',
          summary:
            'Blood pressure remained above target. Reinforced low-salt diet, medication adherence, and home monitoring.',
        },
      ],
      soapNotes: {
        subjective: '',
        objective: '',
        assessment: '',
        plan: '',
      },
      prescriptions: [],
      labRequests: [],
      medicalCertificates: [],
      messages: [
        {
          id: 'm-cardio-1',
          type: 'system',
          text: 'Started consultation with Miguel Santos',
          time: '08:50 AM',
        },
        {
          id: 'm-cardio-2',
          type: 'patient',
          text: 'Good morning, doctor. The chest pain comes and goes and feels heavier when I walk.',
          time: '08:51 AM',
        },
        {
          id: 'm-cardio-3',
          type: 'doctor',
          text: 'Good morning, Miguel. I am reviewing your ECG and triage notes now. Please tell me if the pain is worsening or if you feel dizzy.',
          time: '08:52 AM',
        },
      ],
      requestDecisionNote: 'Approved for active specialist consultation.',
      consultationRequestStatus: 'Approved',
    },
    rejectionNote: '',
    status: 'Approved',
    specialistFinalNotes: null,
    appointmentDate: '2026-07-08T09:00:00.000Z',
    createdAt: '2026-07-08T08:00:00.000Z',
    updatedAt: '2026-07-08T08:00:00.000Z',
  },
  {
    id: 'appt-cardio-adv-002',
    patientId: 'patient-002',
    patientName: 'Angela Cruz',
    careProviderRole: 'Specialist',
    assignedSpecialist: SPECIALIST_NAME,
    department: 'Cardiology',
    specialtyCategory: 'Cardiology',
    queueNumber: 'SP-REF-002',
    consultationType: 'In-Person Consultation',
    urgencyLevel: 'Urgent',
    referringDoctorName: 'Dr. Vaughn Uriel Balane',
    referringDepartment: 'Cardiovascular Services',
    referringFacility: 'OKIEDOC+ Heart Institute',
    reasonForConsultation:
      'Cardiology evaluation for lower-extremity edema, paroxysmal nocturnal dyspnea, and reduced exercise tolerance consistent with early heart failure.',
    specialistNotes:
      'Patient presenting with signs of possible decompensating heart failure including bilateral leg edema, nocturnal dyspnea, and an audible S3 gallop. Urgent cardiology assessment required.',
    patientDetails: {
      id: 'patient-002',
      name: 'Angela Cruz',
      initials: 'AC',
      age: 31,
      gender: 'Female',
      bloodType: 'O+',
      contact: '+63 918 220 5577',
      contactNumber: '+63 918 220 5577',
      specialty: 'Cardiology',
      consultationType: 'In-Person Consultation',
      queueNumber: 'SP-REF-002',
      triagedTime: '11:05 AM',
      complaint:
        'Bilateral lower-extremity edema with paroxysmal nocturnal dyspnea and reduced exercise tolerance.',
      nurseNotes:
        'Patient reports chest discomfort associated with palpitations and shortness of breath on exertion. Vital signs stable. Initial cardiac workup recommended.',
      vitalSigns: {
        bloodPressure: '128/80 mmHg',
        heartRate: '88 bpm',
        temperature: '36.8 C',
        oxygenSaturation: '98%',
      },
      allergies: ['Shellfish', 'Sulfonamide antibiotics'],
      medicalHistory: [
        'Essential hypertension (2019)',
        'Hyperlipidemia',
        'Stable angina (CCS Class II)',
      ],
      completeMedicalHistory: {
        activeDiseases: ['Essential hypertension', 'Hyperlipidemia', 'Stable angina'],
        allergies: ['Shellfish', 'Sulfonamide antibiotics'],
        pastDiseases:
          'Essential hypertension since 2019. Hyperlipidemia noted in adulthood. Stable angina (CCS Class II) diagnosed recently.',
        familyHistory: 'Mother has hypertension. Father has hyperlipidemia.',
        socialHistory: {
          smoking: 'Non-smoker',
          drinking: 'Rare',
          lifestyleNotes: 'Works in moderate-stress environment. Exercises twice weekly.',
        },
        surgeries: 'No previous surgeries reported.',
        currentMedications: ['Lisinopril 10 mg - Once daily', 'Sertraline 50 mg - Once daily'],
      },
      consultationHistory: [
        {
          id: 'hist-cardio-001',
          date: '2026-05-29',
          doctor: 'Dr. Vaughn Uriel Balane',
          department: 'Cardiovascular Services',
          diagnosis: 'Chest discomfort with palpitations',
          summary:
            'Patient referred for cardiology evaluation for chest discomfort associated with palpitations. Initial vital signs stable. Cardiac workup recommended.',
        },
        {
          id: 'hist-cardio-002',
          date: '2025-12-08',
          doctor: 'Dr. Irene Salazar',
          department: 'Cardiology',
          diagnosis: 'Chronic chest pressure with exertional dyspnea',
          summary:
            'Reviewed trigger avoidance, gentle activity modifications, and step-up medication regimen during episodes.',
        },
      ],
      soapNotes: {
        subjective: '',
        objective: '',
        assessment: '',
        plan: '',
      },
      prescriptions: [],
      labRequests: [],
      medicalCertificates: [],
      messages: [
        {
          id: 'msg-p2-1',
          type: 'system',
          text: 'Started consultation with Angela Cruz',
          time: '11:20 AM',
        },
        {
          id: 'msg-p2-2',
          type: 'patient',
          text: 'Doctor, I am experiencing shortness of breath and swelling in my legs.',
          time: '11:21 AM',
        },
        {
          id: 'msg-p2-3',
          type: 'doctor',
          text: 'I see the referral photos, Angela. I will review possible triggers and your previous medication response before we adjust treatment.',
          time: '11:22 AM',
        },
      ],
      requestDecisionNote: 'Awaiting specialist review.',
      consultationRequestStatus: 'Pending',
    },
    rejectionNote: '',
    status: 'Pending',
    specialistFinalNotes: null,
    appointmentDate: '2026-07-08T11:30:00.000Z',
    createdAt: '2026-07-08T11:10:00.000Z',
    updatedAt: '2026-07-08T11:10:00.000Z',
  },
  {
    id: 'appt-cardio-adv-003',
    patientId: 'patient-003',
    patientName: 'Noah Reyes',
    careProviderRole: 'Specialist',
    assignedSpecialist: SPECIALIST_NAME,
    department: 'Cardiology',
    specialtyCategory: 'Cardiology',
    queueNumber: 'SP-REF-003',
    consultationType: 'Chat Consultation',
    urgencyLevel: 'Urgent',
    referringDoctorName: 'Dr. Vaughn Uriel Balane',
    referringDepartment: 'Cardiovascular Services',
    referringFacility: 'OKIEDOC+ Heart Institute',
    reasonForConsultation:
      'Pediatric cardiology evaluation for exertional syncope and detected cardiac murmur in a child with suspected hypertrophic cardiomyopathy.',
    specialistNotes:
      'Pediatric patient with Grade II/VI systolic murmur, exertional syncope, and suspected hypertrophic cardiomyopathy. Echocardiogram and Holter monitoring required for risk stratification.',
    patientDetails: {
      id: 'patient-003',
      name: 'Noah Reyes',
      initials: 'NR',
      age: 9,
      gender: 'Male',
      bloodType: 'B+',
      contact: '+63 919 338 1044',
      contactNumber: '+63 919 338 1044',
      specialty: 'Cardiology',
      consultationType: 'Chat Consultation',
      queueNumber: 'SP-REF-003',
      triagedTime: '08:20 AM',
      complaint:
        'Exertional syncope and detected heart murmur in a child with suspected hypertrophic cardiomyopathy.',
      nurseNotes:
        'Mother reports cough and wheeze worse at dawn and after play. No cyanosis, no fever. Inhaler technique reviewed at triage; child comfortable while speaking in full sentences.',
      vitalSigns: {
        bloodPressure: '102/64 mmHg',
        heartRate: '96 bpm',
        temperature: '36.8 C',
        oxygenSaturation: '97%',
      },
      allergies: ['Dust mites', 'Egg'],
      medicalHistory: [
        'Suspected hypertrophic cardiomyopathy (2022)',
        'Multiple food allergies',
        'Prior PICU admission for status asthmaticus (2025)',
      ],
      completeMedicalHistory: {
        activeDiseases: ['Suspected hypertrophic cardiomyopathy', 'Food allergies'],
        allergies: ['Dust mites', 'Egg'],
        pastDiseases:
          'Suspected hypertrophic cardiomyopathy diagnosed in 2022. Prior PICU admission for status asthmaticus in 2025.',
        familyHistory: 'Father has had a heart condition. Mother has allergic rhinitis.',
        socialHistory: {
          smoking: 'N/A',
          drinking: 'N/A',
          lifestyleNotes: 'School-age child; symptoms worsen with physical exertion and emotional stress.',
        },
        surgeries: 'No previous surgeries reported.',
        currentMedications: [
          'Salbutamol inhaler - As needed',
          'Budesonide inhaler - Twice daily',
        ],
      },
      consultationHistory: [
        {
          id: 'hist-cardio-001',
          date: '2026-06-30',
          doctor: 'Dr. Carla Yuson',
          department: 'Emergency Medicine',
          diagnosis: 'Acute cardiac event',
          summary:
            'Nebulization given with improvement. Discharged with rescue inhaler instructions and cardiology specialist follow-up.',
        },
        {
          id: 'hist-cardio-002',
          date: '2026-04-19',
          doctor: 'Dr. Paolo De Vera',
          department: 'Cardiology',
          diagnosis: 'Suspected hypertrophic cardiomyopathy',
          summary:
            'Reinforced controller adherence and advised allergen reduction measures at home.',
        },
      ],
      soapNotes: {
        subjective:
          'Parent reports recurrent exertional syncope, palpitations, and exercise-induced chest tightness despite recent cardiac clearance.',
        objective:
          'Patient appears alert; Grade II/VI systolic murmur noted at left sternal border, capillary refill <2 seconds, no peripheral edema.',
        assessment:
          'Suspected hypertrophic cardiomyopathy with recent symptomatic event, requiring further risk stratification',
        plan:
          'Schedule transthoracic echocardiogram, perform 24-hour Holter monitoring, limit strenuous activity, and follow up in 2 weeks to review diagnostic results',
      },
      prescriptions: [],
      labRequests: [],
      medicalCertificates: [],
      messages: [
        {
          id: 'msg-p3-1',
          type: 'system',
          text: 'Consultation with Noah Reyes was completed',
          time: '09:15 AM',
        },
        {
          id: 'msg-p3-2',
          type: 'patient',
          text: 'My son still wheezes at night even after the nebulizer from the ER.',
          time: '08:47 AM',
        },
        {
          id: 'msg-p3-3',
          type: 'doctor',
          text: 'Thank you, I have reviewed Noah’s recent ER notes. We will tighten his controller plan and check inhaler technique.',
          time: '08:49 AM',
        },
      ],
      requestDecisionNote:
        'Consultation completed with specialist recommendations sent to the referrer.',
      consultationRequestStatus: 'Completed',
    },
    rejectionNote: '',
    status: 'Completed',
    specialistFinalNotes: {
      specialistClinicalFindings:
        'Grade II/VI systolic murmur at left sternal border; patient remains hemodynamically stable with normal pulses and no signs of heart failure.',
      specializedDiagnosis:
        'Suspected hypertrophic cardiomyopathy with recent symptomatic event, requiring further risk stratification.',
      recommendationsToReferrer:
        'Schedule transthoracic echocardiogram, perform 24-hour Holter monitoring, limit strenuous activity, and follow up in 2 weeks to review diagnostic results.',
    },
    appointmentDate: '2026-07-09T08:45:00.000Z',
    createdAt: '2026-07-09T08:30:00.000Z',
    updatedAt: '2026-07-09T09:15:00.000Z',
    completedAt: '2026-07-09T09:15:00.000Z',
  },
  {
    id: 'appt-cardio-adv-004',
    patientId: 'patient-004',
    patientName: 'Rina Villanueva',
    careProviderRole: 'Specialist',
    assignedSpecialist: SPECIALIST_NAME,
    department: 'Cardiology',
    specialtyCategory: 'Cardiology',
    queueNumber: 'SP-REF-004',
    consultationType: 'Video Consultation',
    urgencyLevel: 'Urgent',
    referringDoctorName: 'Dr. Vaughn Uriel Balane',
    referringDepartment: 'Cardiovascular Services',
    referringFacility: 'OKIEDOC+ Heart Institute',
    reasonForConsultation:
      'Cardiology risk stratification for recurrent exertional palpitations with near-syncopal episodes and family history of myocardial infarction.',
    specialistNotes:
      'Patient with recurrent exertional palpitations and near-syncope. Significant family history of MI noted. ECG, echocardiogram, and Holter monitoring required for arrhythmia and structural workup.',
    patientDetails: {
      id: 'patient-004',
      name: 'Rina Villanueva',
      initials: 'RV',
      age: 46,
      gender: 'Female',
      bloodType: 'AB+',
      contact: '+63 920 551 9033',
      contactNumber: '+63 920 551 9033',
      specialty: 'Cardiology',
      consultationType: 'Video Consultation',
      queueNumber: 'SP-REF-004',
      triagedTime: '01:35 PM',
      complaint:
        'Recurrent exertional palpitations with near-syncopal episodes and a family history of myocardial infarction.',
      nurseNotes:
        'Patient reports palpitations during exertion and shortness of breath. Family history of cardiac disease noted. No focal neurologic deficits. ECG referral offered for cardiology evaluation.',
      vitalSigns: {
        bloodPressure: '124/78 mmHg',
        heartRate: '80 bpm',
        temperature: '36.7 C',
        oxygenSaturation: '98%',
      },
      allergies: ['Latex', 'Sulfonamide antibiotics'],
      medicalHistory: [
        'Hypertension (2018)',
        'Family history of cardiac disease',
        'Exertional palpitations',
      ],
      completeMedicalHistory: {
        activeDiseases: ['Hypertension', 'Exertional palpitations'],
        allergies: ['Latex', 'Sulfonamide antibiotics'],
        pastDiseases:
          'Hypertension diagnosed in 2018. Family history of cardiac disease.',
        familyHistory: 'Paternal uncle with myocardial infarction. Maternal grandmother with hypertension.',
        socialHistory: {
          smoking: 'Non-smoker',
          drinking: 'Occasional',
          lifestyleNotes: 'Works moderate stress environment. Exercises twice weekly. Reports fatigue with exertion.',
        },
        surgeries: 'No previous surgeries reported.',
        currentMedications: ['Lisinopril 10 mg - Once daily', 'Atorvastatin 20 mg - Once nightly'],
      },
      consultationHistory: [
        {
          id: 'hist-cardio-004',
          date: '2026-06-20',
          doctor: 'Dr. Vaughn Uriel Balane',
          department: 'Cardiovascular Services',
          diagnosis: 'Exertional palpitations - Cardiology evaluation',
          summary:
            'Initial cardiac assessment for palpitations and exertional dyspnea. ECG reviewed for baseline rhythm and ischemic changes. Referred for cardiology specialist consultation for risk stratification.',
        },
      ],
      soapNotes: {
        subjective:
          'Patient reports palpitations during physical exertion and occasional shortness of breath. Family history of cardiac disease.',
        objective:
          'Vital signs reviewed. ECG obtained for cardiac rhythm assessment. No acute distress noted.',
        assessment:
          'Patient with exertional palpitations and dyspnea requiring cardiology evaluation',
        plan:
          'ECG and echocardiography recommended. Cardiac specialist consultation for risk stratification.',
      },
      prescriptions: [],
      labRequests: [],
      medicalCertificates: [],
      messages: [
        {
          id: 'm-cardio-1',
          type: 'system',
          text: 'Started consultation with Rina Villanueva',
          time: '01:50 PM',
        },
        {
          id: 'm-cardio-2',
          type: 'patient',
          text: 'Doctor, I experience heart palpitations especially when I climb stairs or exercise.',
          time: '01:52 PM',
        },
        {
          id: 'm-cardio-3',
          type: 'doctor',
          text: 'I see from your referral that we need to evaluate your cardiac health. Let me review your ECG and current medications.',
          time: '01:53 PM',
        },
      ],
      requestDecisionNote:
        'Approved for cardiology specialist consultation.',
      consultationRequestStatus: 'Approved',
    },
    rejectionNote: '',
    status: 'Approved',
    specialistFinalNotes: null,
    appointmentDate: '2026-07-09T14:00:00.000Z',
    createdAt: '2026-07-09T13:35:00.000Z',
    updatedAt: '2026-07-09T13:50:00.000Z',
  },
];

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

const doctor = clone(seedData.doctor || {});
const patients = clone(seedData.patients || []);
const billingItems = clone(seedData.billingItems || []);

function makeId(prefix) {
  return `${prefix}-${Date.now()}-${Math.round(Math.random() * 1000)}`;
}

function createError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function requirePatient(id) {
  const patient = patients.find((record) => String(record.id) === String(id));
  if (!patient) {
    throw createError('Patient not found', 404);
  }
  return patient;
}

function requireBilling(id) {
  const item = billingItems.find((record) => String(record.id) === String(id));
  if (!item) {
    throw createError('Billing item not found', 404);
  }
  return item;
}

function getDoctorSummary() {
  const counts = patients.reduce(
    (acc, patient) => {
      const status = String(patient.status || '').trim();
      acc.total += 1;
      if (status === 'Waiting') acc.waiting += 1;
      if (status === 'In Consultation') acc.inConsultation += 1;
      if (status === 'Completed') acc.completed += 1;
      return acc;
    },
    { total: 0, waiting: 0, inConsultation: 0, completed: 0 }
  );

  return {
    patients: counts,
    billing: {
      total: billingItems.length,
      overdue: billingItems.filter((item) => item.status === 'Overdue').length,
      pending: billingItems.filter((item) => item.status === 'Pending').length,
    },
  };
}

function isSpecialistRecord(appointment) {
  return (
    appointment &&
    appointment.careProviderRole === 'Specialist' &&
    SPECIALIST_DEPARTMENTS.includes(appointment.department)
  );
}

function requireAppointment(id) {
  const appointment = appointments.find((record) => record.id === id);
  if (!appointment) {
    throw createError('Appointment not found', 404);
  }
  return appointment;
}

function ensureCompletedNotes(notes) {
  if (!notes) {
    throw createError(
      'Completed status requires specialistClinicalFindings, specializedDiagnosis, and recommendationsToReferrer.',
      400
    );
  }

  const specialistClinicalFindings = String(notes.specialistClinicalFindings || '').trim();
  const specializedDiagnosis = String(notes.specializedDiagnosis || '').trim();
  const recommendationsToReferrer = String(notes.recommendationsToReferrer || '').trim();

  if (!specialistClinicalFindings || !specializedDiagnosis || !recommendationsToReferrer) {
    throw createError(
      'Completed status requires specialistClinicalFindings, specializedDiagnosis, and recommendationsToReferrer.',
      400
    );
  }

  return {
    specialistClinicalFindings: sanitizeInput(specialistClinicalFindings),
    specializedDiagnosis: sanitizeInput(specializedDiagnosis),
    recommendationsToReferrer: sanitizeInput(recommendationsToReferrer),
  };
}

module.exports = {
  getBootstrap() {
    return clone({
      doctor,
      patients,
      billingItems,
      summary: getDoctorSummary(),
    });
  },

  getSummary() {
    return clone(getDoctorSummary());
  },

  getDoctor() {
    return clone(doctor);
  },

  updateDoctor(patch) {
    Object.assign(doctor, sanitizeInput(patch || {}));
    return clone(doctor);
  },

  listPatients(status) {
    if (!status || status === 'ALL') {
      return clone(patients);
    }
    return clone(patients.filter((patient) => patient.status === status));
  },

  getPatient(id) {
    return clone(requirePatient(id));
  },

  updatePatient(id, patch) {
    const patient = requirePatient(id);
    Object.assign(patient, sanitizeInput(patch || {}));
    return clone(patient);
  },

  updatePatientStatus(id, patch) {
    const patient = requirePatient(id);
    Object.assign(patient, sanitizeInput(patch || {}));
    return clone(patient);
  },

  updateSoap(id, patch) {
    const patient = requirePatient(id);
    patient.soapNotes = {
      ...(patient.soapNotes || {}),
      ...sanitizeInput(patch || {}),
    };
    return clone(patient);
  },

  addPrescription(id, prescription) {
    const patient = requirePatient(id);
    const next = {
      id: makeId('rx'),
      ...sanitizeInput(prescription || {}),
    };
    patient.prescriptions = Array.isArray(patient.prescriptions) ? patient.prescriptions : [];
    patient.prescriptions.push(next);
    return clone(next);
  },

  updatePrescription(id, prescriptionId, patch) {
    const patient = requirePatient(id);
    patient.prescriptions = Array.isArray(patient.prescriptions) ? patient.prescriptions : [];
    const target = patient.prescriptions.find((record) => String(record.id) === String(prescriptionId));
    if (!target) {
      throw createError('Prescription not found', 404);
    }
    Object.assign(target, sanitizeInput(patch || {}));
    return clone(target);
  },

  deletePrescription(id, prescriptionId) {
    const patient = requirePatient(id);
    patient.prescriptions = Array.isArray(patient.prescriptions) ? patient.prescriptions : [];
    const index = patient.prescriptions.findIndex((record) => String(record.id) === String(prescriptionId));
    if (index < 0) {
      throw createError('Prescription not found', 404);
    }
    const [removed] = patient.prescriptions.splice(index, 1);
    return clone(removed);
  },

  addLabRequest(id, labRequest) {
    const patient = requirePatient(id);
    const next = {
      id: makeId('lab'),
      ...sanitizeInput(labRequest || {}),
    };
    patient.labRequests = Array.isArray(patient.labRequests) ? patient.labRequests : [];
    patient.labRequests.push(next);
    return clone(next);
  },

  deleteLabRequest(id, labRequestId) {
    const patient = requirePatient(id);
    patient.labRequests = Array.isArray(patient.labRequests) ? patient.labRequests : [];
    const index = patient.labRequests.findIndex((record) => String(record.id) === String(labRequestId));
    if (index < 0) {
      throw createError('Lab request not found', 404);
    }
    const [removed] = patient.labRequests.splice(index, 1);
    return clone(removed);
  },

  updateCertificate(id, certificate) {
    const patient = requirePatient(id);
    const next = {
      id: certificate?.id || patient.medicalCertificates?.[0]?.id || makeId('cert'),
      ...sanitizeInput(certificate || {}),
    };
    patient.medicalCertificates = [next];
    return clone(next);
  },

  addMessage(id, message) {
    const patient = requirePatient(id);
    const next = {
      id: makeId('msg'),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      ...sanitizeInput(message || {}),
    };
    patient.messages = Array.isArray(patient.messages) ? patient.messages : [];
    patient.messages.push(next);
    return clone(next);
  },

  addReferral(id, referral) {
    const patient = requirePatient(id);
    const next = {
      id: makeId('ref'),
      createdAt: new Date().toISOString(),
      ...sanitizeInput(referral || {}),
    };
    patient.referrals = Array.isArray(patient.referrals) ? patient.referrals : [];
    patient.referrals.push(next);
    return clone(next);
  },

  listBilling(status) {
    if (!status || status === 'ALL') {
      return clone(billingItems);
    }
    return clone(billingItems.filter((item) => item.status === status));
  },

  updateBilling(id, patch) {
    const item = requireBilling(id);
    Object.assign(item, sanitizeInput(patch || {}));
    return clone(item);
  },

  getSpecialistRoster() {
    return clone(specialistRoster);
  },

  createAppointment(payload) {
    if (payload.careProviderRole !== 'Specialist') {
      throw createError('Only specialist consultations are accepted by this endpoint.', 400);
    }

    if (!SPECIALIST_DEPARTMENTS.includes(payload.department)) {
      throw createError(
        `Invalid department. Must be one of: ${SPECIALIST_DEPARTMENTS.join(', ')}`,
        400
      );
    }

    const now = new Date().toISOString();

    const appointment = {
      id: makeId('appt'),
      patientId: sanitizeInput(payload.patientId),
      patientName: sanitizeInput(payload.patientName),
      careProviderRole: 'Specialist',
      assignedSpecialist: sanitizeInput(payload.assignedSpecialist || SPECIALIST_NAME),
      department: payload.department,
      reasonForConsultation: sanitizeInput(payload.reasonForConsultation),
      status: 'Pending',
      specialistFinalNotes: null,
      createdAt: now,
      updatedAt: now,
    };

    appointments.unshift(appointment);
    return clone(appointment);
  },

  listAppointments() {
    return clone(appointments);
  },

  getAppointment(id) {
    return clone(requireAppointment(id));
  },

  updateAppointmentStatus(id, nextStatus, completionNotes) {
    const appointment = requireAppointment(id);

    if (!isSpecialistRecord(appointment)) {
      throw createError('Appointment does not belong to a specialist workflow.', 400);
    }

    if (!APPOINTMENT_STATUSES.includes(nextStatus)) {
      throw createError(
        `Invalid status. Must be one of: ${APPOINTMENT_STATUSES.join(', ')}`,
        400
      );
    }

    appointment.status = nextStatus;
    appointment.updatedAt = new Date().toISOString();

    if (nextStatus === 'Completed') {
      appointment.specialistFinalNotes = ensureCompletedNotes(completionNotes);
      appointment.completedAt = appointment.updatedAt;
    } else {
      appointment.specialistFinalNotes = null;
      delete appointment.completedAt;
    }

    return clone(appointment);
  },
};
