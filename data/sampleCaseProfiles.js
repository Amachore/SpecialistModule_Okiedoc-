// Fallback profiles aligned to database.json and store.js.
// Used by SpecialistConsultationScreen when API data is absent or incomplete.
// Update these whenever database.json patients are updated.

const EMPTY_SOAP_NOTES = {
  subjective: '',
  objective: '',
  assessment: '',
  plan: '',
};

const FALLBACK_PROFILES = [
  {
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
    soapNotes: EMPTY_SOAP_NOTES,
    prescriptions: [],
    labRequests: [],
    medicalCertificates: [],
    messages: [
      { type: 'system', text: 'Started consultation with Miguel Santos', time: '08:50 AM' },
      { type: 'patient', text: 'Good morning, doctor. The chest pain comes and goes and feels heavier when I walk.', time: '08:51 AM' },
      { type: 'doctor', text: 'Good morning, Miguel. I am reviewing your ECG and triage notes now. Please tell me if the pain is worsening or if you feel dizzy.', time: '08:52 AM' },
    ],
    requestDecisionNote: 'Approved for active specialist consultation.',
    consultationRequestStatus: 'Approved',
  },
  {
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
    complaint: 'Bilateral lower-extremity edema with paroxysmal nocturnal dyspnea and reduced exercise tolerance.',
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
    soapNotes: EMPTY_SOAP_NOTES,
    prescriptions: [],
    labRequests: [],
    medicalCertificates: [],
    messages: [
      { type: 'system', text: 'Started consultation with Angela Cruz', time: '11:20 AM' },
      { type: 'patient', text: 'Doctor, I am experiencing shortness of breath and swelling in my legs.', time: '11:21 AM' },
      { type: 'doctor', text: 'I see the referral photos, Angela. I will review possible triggers and your previous medication response before we adjust treatment.', time: '11:22 AM' },
    ],
    requestDecisionNote: 'Awaiting specialist review.',
    consultationRequestStatus: 'Pending',
  },
  {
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
    complaint: 'Exertional syncope and detected heart murmur in a child with suspected hypertrophic cardiomyopathy.',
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
        summary: 'Reinforced controller adherence and advised allergen reduction measures at home.',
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
      { type: 'system', text: 'Consultation with Noah Reyes was completed', time: '09:15 AM' },
      { type: 'patient', text: 'My son still wheezes at night even after the nebulizer from the ER.', time: '08:47 AM' },
      { type: 'doctor', text: 'Thank you, I have reviewed Noah\'s recent ER notes. We will tighten his controller plan and check inhaler technique.', time: '08:49 AM' },
    ],
    requestDecisionNote: 'Consultation completed with specialist recommendations sent to the referrer.',
    consultationRequestStatus: 'Completed',
  },
  {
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
    complaint: 'Recurrent exertional palpitations with near-syncopal episodes and a family history of myocardial infarction.',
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
      pastDiseases: 'Hypertension diagnosed in 2018. Family history of cardiac disease.',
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
      assessment: 'Patient with exertional palpitations and dyspnea requiring cardiology evaluation',
      plan: 'ECG and echocardiography recommended. Cardiac specialist consultation for risk stratification.',
    },
    prescriptions: [],
    labRequests: [],
    medicalCertificates: [],
    messages: [
      { type: 'system', text: 'Started consultation with Rina Villanueva', time: '01:50 PM' },
      { type: 'patient', text: 'Doctor, I experience heart palpitations especially when I climb stairs or exercise.', time: '01:52 PM' },
      { type: 'doctor', text: 'I see from your referral that we need to evaluate your cardiac health. Let me review your ECG and current medications.', time: '01:53 PM' },
    ],
    requestDecisionNote: 'Approved for cardiology specialist consultation.',
    consultationRequestStatus: 'Approved',
  },
];

// Primary lookup by patient ID; secondary lookup by normalized name.
const PROFILES_BY_ID = Object.fromEntries(
  FALLBACK_PROFILES.map((profile) => [profile.id.toLowerCase(), profile])
);

const PROFILES_BY_NAME = Object.fromEntries(
  FALLBACK_PROFILES.map((profile) => [profile.name.toLowerCase(), profile])
);

const DEFAULT_PROFILE = FALLBACK_PROFILES[2]; // Noah Reyes — has filled soapNotes

export function getFallbackSampleProfile(normalizedPatientName, normalizedPatientId) {
  const id = String(normalizedPatientId || '').trim().toLowerCase();
  const name = String(normalizedPatientName || '').trim().toLowerCase();

  return PROFILES_BY_ID[id] || PROFILES_BY_NAME[name] || DEFAULT_PROFILE;
}