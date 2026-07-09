const todayIso = new Date().toISOString().slice(0, 10);

function deepClone(value) {
  return JSON.parse(JSON.stringify(value));
}

const cardioReferral = {
  id: 'cardio-ref-001',
  appointmentId: 'appt-cardio-adv-001',
  referralNumber: 'SP-REF-001',
  queueNumber: 'SP-REF-001',
  status: 'Approved',
  urgency: 'Emergency',
  department: 'Cardiology',
  scheduledDate: todayIso,
  scheduledTime: '9:00 AM',
  acceptedAt: '08:50 AM',
  consultationStatus: 'Approved',
  resultsPending: true,
  referringDoctor: 'Dr. Vaughn Uriel Balane',
  referringDepartment: 'Cardiovascular Services',
  referringFacility: 'OKIEDOC+ Heart Institute',
  clinicalQuestion:
    'Assess high-risk chest pain with abnormal ECG and determine if this represents acute coronary syndrome or arrhythmia-triggered ischemia.',
  reason: 'Escalated chest pain with abnormal ECG from referring physician.',
  referralNote:
    'Patient reports intermittent crushing chest pain radiating to the left arm with lightheadedness on exertion. Referring ECG shows new T-wave inversion in V4-V6.',
  rejectionNote: '',
  specialistNotes: {
    soap: {
      subjective: '',
      objective: '',
      assessment: '',
      plan: '',
    },
    clinicalFindings:
      'Escalated chest pain with abnormal ECG from referring physician. Needs urgent cardiology assessment for possible acute coronary syndrome versus ischemia-triggered arrhythmia.',
    specializedAssessment: '',
    treatmentPlan: '',
    priorNotesReview:
      'Referring physician documented chest pain episodes with exertional worsening and ECG changes requiring urgent specialist review.',
    advancedDiagnosis: '',
    diagnosticPlan: '',
  },
  diagnosis: '',
  recommendations: '',
  referralFeedback: '',
  supportingResults: [
    {
      id: 'cardio-sr-001',
      title: '12-lead ECG',
      summary: 'New T-wave inversion in V4-V6 without ST elevation.',
      status: 'Reviewed',
    },
    {
      id: 'cardio-sr-002',
      title: 'Initial troponin',
      summary: 'Borderline elevation; repeat sample recommended.',
      status: 'Pending',
    },
  ],
  patient: {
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
    allergies: ['Peanuts'],
    medicalHistory: [
      'Paroxysmal atrial fibrillation (2023)',
      'Hypertension (2018)',
      'Type 2 Diabetes Mellitus (2020)',
    ],
    vitalSigns: {
      bloodPressure: '146/92 mmHg',
      heartRate: '104 bpm',
      temperature: '36.9 C',
      oxygenSaturation: '97%',
    },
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
        doctor: 'Dr. Vaughn Uriel Balane',
        department: 'Cardiovascular Services',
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
};

const pulmoReferral = {
  id: 'pulmo-ref-001',
  appointmentId: 'appt-pulmo-adv-001',
  referralNumber: 'SP-REF-004',
  queueNumber: 'SP-REF-004',
  status: 'Pending',
  urgency: 'Urgent',
  department: 'Pulmonology',
  scheduledDate: todayIso,
  scheduledTime: '1:15 PM',
  acceptedAt: '',
  consultationStatus: 'Pending',
  resultsPending: true,
  referringDoctor: 'Dr. Roberto Fernandez',
  referringDepartment: 'Internal Medicine',
  referringFacility: 'OKIEDOC+ Central Clinic',
  clinicalQuestion:
    'Evaluate persistent cough with dyspnea on exertion and abnormal chest imaging to rule out interstitial lung disease or malignancy.',
  reason: 'Persistent dry cough for 3 months with progressive dyspnea and concerning chest X-ray findings.',
  referralNote:
    'Patient reports dry, non-productive cough worsening over 3 months with dyspnea on exertion. Recent chest X-ray shows subtle bilateral interstitial opacities. No fever or hemoptysis. History of occupational exposure to construction dust.',
  rejectionNote: '',
  specialistNotes: {
    soap: {
      subjective: '',
      objective: '',
      assessment: '',
      plan: '',
    },
    clinicalFindings:
      'Persistent dry cough with dyspnea on exertion and abnormal chest imaging findings suggestive of possible interstitial lung process.',
    specializedAssessment: '',
    treatmentPlan: '',
    priorNotesReview:
      'Internal medicine workup included chest X-ray with bilateral interstitial opacities and normal CBC. Patient reports occupational construction exposure history.',
    advancedDiagnosis: '',
    diagnosticPlan: '',
  },
  diagnosis: '',
  recommendations: '',
  referralFeedback: '',
  supportingResults: [
    {
      id: 'pulmo-sr-001',
      title: 'Chest X-ray (PA and lateral)',
      summary: 'Bilateral interstitial opacities with basilar predominance, no consolidation or pleural effusion.',
      status: 'Reviewed',
    },
    {
      id: 'pulmo-sr-002',
      title: 'Complete Blood Count',
      summary: 'Normal WBC, hemoglobin, and hematocrit. No anemia or leukocytosis.',
      status: 'Reviewed',
    },
  ],
  patient: {
    id: 'patient-005',
    name: 'Maria Garcia',
    initials: 'MG',
    age: 52,
    gender: 'Female',
    bloodType: 'B+',
    contact: '+63 919 555 8834',
    contactNumber: '+63 919 555 8834',
    specialty: 'Pulmonology',
    consultationType: 'Video Consultation',
    queueNumber: 'SP-REF-004',
    triagedTime: '12:55 PM',
    complaint: 'Persistent dry cough with progressive dyspnea on exertion for 3 months.',
    nurseNotes:
      'Patient reports non-productive cough for 3 months, worsening dyspnea on exertion. No fever, hemoptysis, or night sweats. Occupational history includes 15 years in construction with dust exposure. SpO2 96% at rest, drops to 93% on exertion. Vital signs otherwise stable.',
    allergies: ['Dust mites', 'Penicillin'],
    medicalHistory: [
      'Hypertension (2015)',
      'Hyperlipidemia (2018)',
      'Occupational exposure history',
    ],
    vitalSigns: {
      bloodPressure: '138/85 mmHg',
      heartRate: '78 bpm',
      temperature: '36.7 C',
      oxygenSaturation: '96%',
    },
    completeMedicalHistory: {
      activeDiseases: ['Hypertension', 'Hyperlipidemia'],
      allergies: ['Dust mites', 'Penicillin'],
      pastDiseases:
        'Hypertension diagnosed 2015. Hyperlipidemia since 2018. No prior pulmonary disease.',
      familyHistory: 'Father had chronic bronchitis. Mother has asthma.',
      socialHistory: {
        smoking: 'Non-smoker, never smoked',
        drinking: 'Moderate, weekends only',
        lifestyleNotes: '15 years construction work with dust exposure. Lives in urban area. Exercises twice weekly.',
      },
      surgeries: 'No previous surgeries.',
      currentMedications: [
        'Amlodipine 5 mg - Once daily',
        'Simvastatin 20 mg - Once nightly',
        'Aspirin 81 mg - Once daily',
      ],
    },
    consultationHistory: [
      {
        id: 'hist-pulmo-001',
        date: '2026-06-15',
        doctor: 'Dr. Roberto Fernandez',
        department: 'Internal Medicine',
        diagnosis: 'Persistent cough with abnormal chest imaging',
        summary:
          'Evaluated for chronic cough and dyspnea. Chest X-ray ordered showing interstitial opacities. Referred for pulmonology consultation to rule out occupational or interstitial lung disease.',
      },
      {
        id: 'hist-pulmo-002',
        date: '2026-03-10',
        doctor: 'Dr. Patricia Reyes',
        department: 'General Practice',
        diagnosis: 'Hypertension and lipid management follow-up',
        summary:
          'Blood pressure controlled on current regimen. Cholesterol within target range. Advised weight reduction and exercise.',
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
        id: 'm-pulmo-1',
        type: 'system',
        text: 'Started consultation with Maria Garcia',
        time: '1:15 PM',
      },
      {
        id: 'm-pulmo-2',
        type: 'patient',
        text: 'Doctor, the cough has been bothering me for months. It gets worse when I climb stairs.',
        time: '1:16 PM',
      },
      {
        id: 'm-pulmo-3',
        type: 'doctor',
        text: 'I see from your referral that the chest X-ray shows some concerning findings. Let me review your complete history and discuss next steps for diagnosis.',
        time: '1:17 PM',
      },
    ],
    requestDecisionNote: 'Awaiting specialist review for pulmonary assessment.',
    consultationRequestStatus: 'Pending',
  },
};

const dermaReferral = {
  id: 'derma-ref-001',
  appointmentId: 'appt-derma-adv-001',
  referralNumber: 'SP-REF-002',
  queueNumber: 'SP-REF-002',
  status: 'Pending',
  urgency: 'Urgent',
  department: 'Cardiology',
  scheduledDate: todayIso,
  scheduledTime: '11:30 AM',
  acceptedAt: '',
  consultationStatus: 'Pending',
  resultsPending: true,
  referringDoctor: 'Dr. Vaughn Uriel Balane',
  referringDepartment: 'Cardiovascular Services',
  referringFacility: 'OKIEDOC+ Heart Institute',
  clinicalQuestion:
    'Cardiology specialist evaluation for palpitations and exertional dyspnea.',
  reason: 'Chest discomfort with palpitations requiring cardiology specialist evaluation.',
  referralNote:
    'Patient reports chest discomfort associated with palpitations and shortness of breath on exertion. Referred for cardiology specialist consultation to assess cardiac risk.',
  rejectionNote: '',
  specialistNotes: {
    soap: {
      subjective: '',
      objective: '',
      assessment: '',
      plan: '',
    },
    clinicalFindings:
      'Chest discomfort and palpitations requiring cardiology assessment. Rule out cardiac etiology.',
    specializedAssessment: '',
    treatmentPlan: '',
    priorNotesReview:
      'Patient with hypertension and family history of cardiac disease. Initial vital signs stable.',
    advancedDiagnosis: '',
    diagnosticPlan: '',
  },
  diagnosis: '',
  recommendations: '',
  referralFeedback: '',
  supportingResults: [
    {
      id: 'cardio-sr-001',
      title: 'ECG Assessment',
      summary: 'Initial ECG reviewed for baseline cardiac rhythm and ischemic changes.',
      status: 'Reviewed',
    },
  ],
  patient: {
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
      'Chest discomfort with palpitations and exertional dyspnea.',
    nurseNotes:
      'Patient reports chest discomfort associated with palpitations and shortness of breath on exertion. Vital signs stable. Initial cardiac workup recommended.',
    allergies: ['Shellfish', 'Sulfonamide antibiotics'],
    medicalHistory: [
      'Hypertension (2022)',
      'Anxiety disorder',
      'Family history of cardiac disease',
    ],
    vitalSigns: {
      bloodPressure: '128/80 mmHg',
      heartRate: '88 bpm',
      temperature: '36.8 C',
      oxygenSaturation: '98%',
    },
    completeMedicalHistory: {
      activeDiseases: ['Hypertension', 'Anxiety disorder'],
      allergies: ['Shellfish', 'Sulfonamide antibiotics'],
      pastDiseases: 'Hypertension diagnosed in 2022. Anxiety managed with medication.',
      familyHistory: 'Father had myocardial infarction at age 55. Mother has hypertension.',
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
        date: '2026-06-20',
        doctor: 'Dr. Vaughn Uriel Balane',
        department: 'Cardiovascular Services',
        diagnosis: 'Palpitations with exertional dyspnea - Cardiology evaluation',
        summary:
          'Initial cardiac assessment. ECG and troponin reviewed. Referred for cardiology specialist consultation for risk stratification.',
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
        text: 'Started consultation with Angela Cruz',
        time: '11:20 AM',
      },
      {
        id: 'm-cardio-2',
        type: 'patient',
        text: 'Doctor, I have been experiencing chest discomfort when I climb stairs or walk fast.',
        time: '11:21 AM',
      },
      {
        id: 'm-cardio-3',
        type: 'doctor',
        text: 'I see from your referral that we need to evaluate your cardiac risk. Let me review your ECG and current medications.',
        time: '11:22 AM',
      },
    ],
    requestDecisionNote: 'Approved for cardiology specialist consultation.',
    consultationRequestStatus: 'Pending',
  },
};

const pediaReferral = {
  id: 'pedia-ref-001',
  appointmentId: 'appt-pedia-adv-001',
  referralNumber: 'SP-REF-003',
  queueNumber: 'SP-REF-003',
  status: 'Completed',
  urgency: 'Urgent',
  department: 'Cardiology',
  scheduledDate: todayIso,
  scheduledTime: '8:45 AM',
  acceptedAt: '08:45 AM',
  consultationStatus: 'Completed',
  completedAt: '09:15 AM',
  resultsPending: false,
  referringDoctor: 'Dr. Vaughn Uriel Balane',
  referringDepartment: 'Cardiovascular Services',
  referringFacility: 'OKIEDOC+ Heart Institute',
  clinicalQuestion:
    'Pediatric cardiac evaluation for palpitations and exertional dyspnea.',
  reason:
    'Pediatric cardiac evaluation for palpitations with exertional dyspnea and family history of congenital heart disease.',
  referralNote:
    'Patient reports palpitations during sports activities. Mother concerned about child tiring easily compared to peers. Referred for pediatric cardiology specialist evaluation.',
  rejectionNote: '',
  specialistNotes: {
    soap: {
      subjective:
        'Patient reports palpitations noticed during sports activities. Mother concerned about child tiring easily.',
      objective:
        'Vital signs within normal limits for age. Regular heart rate and rhythm on auscultation. No murmurs appreciated.',
      assessment:
        'Pediatric patient with exertional palpitations requiring cardiology evaluation',
      plan:
        'ECG and echocardiography recommended. Cardiac specialist consultation for definitive diagnosis.',
    },
    clinicalFindings:
      'Pediatric patient with exertional palpitations and family history of cardiac disease requiring cardiology specialist evaluation.',
    specializedAssessment:
      'Pediatric cardiac assessment completed. Further testing recommended.',
    treatmentPlan:
      'ECG and echocardiography ordered. Follow-up with cardiac specialist.',
    priorNotesReview:
      'Family history of congenital heart disease noted. Patient currently limited in sports by dyspnea on exertion.',
    advancedDiagnosis:
      'Pediatric cardiac evaluation in progress.',
    diagnosticPlan:
      'Complete ECG and echocardiography. Holter monitoring if indicated based on initial results.',
  },
  diagnosis:
    'Pediatric cardiac evaluation for palpitations.',
  recommendations:
    'ECG and echocardiography. Follow-up with cardiology specialist. Activity modification pending cardiac clearance.',
  referralFeedback:
    'Pediatric cardiology consultation completed. Specialist to follow up with family regarding cardiac testing results.',
  supportingResults: [
    {
      id: 'pedia-sr-001',
      title: 'ECG Assessment',
      summary: 'Age-appropriate ECG obtained for baseline rhythm analysis.',
      status: 'Reviewed',
    },
  ],
  patient: {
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
      'Pediatric cardiac evaluation for palpitations and exertional dyspnea.',
    nurseNotes:
      'Patient reports palpitations and occasional shortness of breath during physical activity. Mother notes child tires easily compared to peers. No chest pain or syncope. Vital signs within normal limits for age.',
    allergies: ['Penicillin', 'Latex'],
    medicalHistory: [
      'Family history of congenital heart disease',
      'Exertional palpitations',
      'Growth monitoring follow-up',
    ],
    vitalSigns: {
      bloodPressure: '112/68 mmHg',
      heartRate: '92 bpm',
      temperature: '36.8 C',
      oxygenSaturation: '98%',
    },
    completeMedicalHistory: {
      activeDiseases: ['Exertional palpitations'],
      allergies: ['Penicillin', 'Latex'],
      pastDiseases: 'No significant past medical history. Family history of congenital heart disease.',
      familyHistory: 'Paternal uncle with bicuspid aortic valve. Maternal grandmother with rheumatic heart disease.',
      socialHistory: {
        smoking: 'N/A',
        drinking: 'N/A',
        lifestyleNotes: 'School-age child; active in school sports but limited by dyspnea on exertion.',
      },
      surgeries: 'No previous surgeries reported.',
      currentMedications: [],
    },
    consultationHistory: [
      {
        id: 'hist-cardio-001',
        date: '2026-07-01',
        doctor: 'Dr. Vaughn Uriel Balane',
        department: 'Cardiovascular Services',
        diagnosis: 'Pediatric cardiac evaluation for palpitations',
        summary:
          'Initial assessment of palpitations and exertional dyspnea. Referred for pediatric cardiology evaluation to rule out structural or arrhythmogenic causes.',
      },
    ],
    soapNotes: {
      subjective:
        'Patient reports palpitations noticed during sports activities. Mother concerned about child tiring easily.',
      objective:
        'Vital signs within normal limits for age. Regular heart rate and rhythm on auscultation. No murmurs appreciated.',
      assessment:
        'Pediatric patient with exertional palpitations requiring cardiology evaluation',
      plan:
        'ECG and echocardiography recommended. Cardiac specialist consultation for definitive diagnosis.',
    },
    prescriptions: [],
    labRequests: [],
    medicalCertificates: [],
    messages: [
      {
        id: 'm-cardio-1',
        type: 'system',
        text: 'Consultation with Noah Reyes was completed',
        time: '09:15 AM',
      },
      {
        id: 'm-cardio-2',
        type: 'patient',
        text: 'My heart feels like it is racing sometimes when I run at school.',
        time: '08:47 AM',
      },
      {
        id: 'm-cardio-3',
        type: 'doctor',
        text: 'Thank you for that information. We will perform some heart tests to make sure everything is working properly.',
        time: '08:49 AM',
      },
    ],
    requestDecisionNote:
      'Consultation completed. Cardiology specialist follow-up recommended.',
    consultationRequestStatus: 'Completed',
  },
};

const neuroReferral = {
  id: 'cardio-ref-004',
  appointmentId: 'appt-cardio-adv-004',
  referralNumber: 'SP-REF-004',
  queueNumber: 'SP-REF-004',
  status: 'Approved',
  urgency: 'Urgent',
  department: 'Cardiology',
  scheduledDate: todayIso,
  scheduledTime: '2:00 PM',
  acceptedAt: '01:50 PM',
  consultationStatus: 'Approved',
  resultsPending: true,
  referringDoctor: 'Dr. Vaughn Uriel Balane',
  referringDepartment: 'Cardiovascular Services',
  referringFacility: 'OKIEDOC+ Heart Institute',
  clinicalQuestion:
    'Cardiology specialist evaluation for palpitations and exertional dyspnea.',
  reason:
    'Chest discomfort with palpitations and shortness of breath on exertion requiring cardiology specialist evaluation.',
  referralNote:
    'Patient reports palpitations and exertional dyspnea with family history of cardiac disease. Referred for cardiology specialist consultation to assess cardiac risk and rule out structural or arrhythmogenic causes.',
  rejectionNote:
    '',
  specialistNotes: {
    soap: {
      subjective: '',
      objective: '',
      assessment: '',
      plan: '',
    },
    clinicalFindings:
      'Patient with palpitations and exertional dyspnea requiring cardiology assessment. Family history of cardiac disease increases risk.',
    specializedAssessment: '',
    treatmentPlan: '',
    priorNotesReview:
      'Cardiology workup indicated for palpitations and exertional dyspnea. Initial vital signs reviewed.',
    advancedDiagnosis: '',
    diagnosticPlan: '',
  },
  diagnosis: 'Exertional palpitations with family history of cardiac disease - Cardiology evaluation pending',
  recommendations: 'ECG and echocardiography recommended. Holter monitoring if indicated based on initial results.',
  referralFeedback:
    'Cardiology consultation scheduled. Specialist to evaluate for arrhythmia or structural heart disease.',
  supportingResults: [
    {
      id: 'cardio-sr-004',
      title: 'ECG Assessment',
      summary: 'Initial ECG reviewed for cardiac rhythm and ischemic changes.',
      status: 'Reviewed',
    },
  ],
  patient: {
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
      'Palpitations and exertional dyspnea requiring cardiology specialist evaluation.',
    nurseNotes:
      'Patient reports palpitations during exertion and shortness of breath. Family history of cardiac disease noted. No focal neurologic deficits. ECG referral offered for cardiology evaluation.',
    allergies: ['Latex', 'Sulfonamide antibiotics'],
    medicalHistory: [
      'Hypertension (2018)',
      'Family history of cardiac disease',
      'Exertional palpitations',
    ],
    vitalSigns: {
      bloodPressure: '124/78 mmHg',
      heartRate: '80 bpm',
      temperature: '36.7 C',
      oxygenSaturation: '98%',
    },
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
};

export const mockReferralQueues = {
  Cardiology: [cardioReferral, dermaReferral, pediaReferral, neuroReferral],
  Cardiologist: [cardioReferral, dermaReferral, pediaReferral, neuroReferral],
  Dermatology: [],
  Pulmonology: [pulmoReferral],
  Pediatrics: [],
  Neurology: [],
  Specialist: [cardioReferral, dermaReferral, pulmoReferral, pediaReferral, neuroReferral],
};

export function getMockReferralsForSpecialist(specialty) {
  return deepClone(mockReferralQueues[specialty] || []);
}
