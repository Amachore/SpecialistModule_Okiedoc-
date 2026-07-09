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
    id: 'cardio-ref-001',
    appointmentId: 'appt-cardio-adv-001',
    referralNumber: 'SP-REF-001',
    queueNumber: 'SP-REF-001',
    status: 'Approved',
    urgency: 'Emergency',
    department: 'Cardiology',
    scheduledDate: new Date().toISOString().slice(0, 10),
    scheduledTime: '9:00 AM',
    referringDoctor: 'Dr. Vaughn Uriel Balane',
    referringDepartment: 'Cardiovascular Services',
    referringFacility: 'OKIEDOC+ Heart Institute',
    reason: 'Escalated chest pain with abnormal ECG from referring physician.',
    referralNote:
      'Patient reports intermittent crushing chest pain radiating to the left arm with lightheadedness on exertion. Referring ECG shows new T-wave inversion in V4-V6.',
    clinicalQuestion:
      'Assess high-risk chest pain with abnormal ECG and determine if this represents acute coronary syndrome or arrhythmia-triggered ischemia.',
    acceptedAt: '08:50 AM',
    rejectionNote: '',
    consultationStatus: 'Approved',
    resultsPending: true,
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
      nurseNotes:
        'Patient reports intermittent crushing chest pain radiating to the left arm since early morning. Referring ECG shows new T-wave inversion in V4-V6. Pain improved from 8/10 to 5/10 after rest. SpO2 stable on room air.',
      prescriptions: [],
      labRequests: [],
      medicalCertificates: [],
      messages: [
        {
          id: 'msg-p1-1',
          type: 'system',
          text: 'Started consultation with Miguel Santos',
          time: '08:50 AM',
        },
        {
          id: 'msg-p1-2',
          type: 'patient',
          text: 'Good morning, doctor. The chest pain comes and goes and feels heavier when I walk.',
          time: '08:51 AM',
        },
        {
          id: 'msg-p1-3',
          type: 'doctor',
          text: 'Good morning, Miguel. I am reviewing your ECG and triage notes now. Please tell me if the pain is worsening or if you feel dizzy.',
          time: '08:52 AM',
        },
      ],
      requestDecisionNote: 'Approved for active specialist consultation.',
      consultationRequestStatus: 'Approved',
    },
  },
  {
    id: 'cardio-ref-002',
    appointmentId: 'appt-cardio-adv-002',
    referralNumber: 'SP-REF-002',
    queueNumber: 'SP-REF-002',
    status: 'Pending',
    urgency: 'Urgent',
    department: 'Cardiology',
    scheduledDate: new Date().toISOString().slice(0, 10),
    scheduledTime: '11:30 AM',
    referringDoctor: 'Dr. Vaughn Uriel Balane',
    referringDepartment: 'Cardiovascular Service',
    referringFacility: 'OKIEDOC+ Heart Institute',
    reason:
      'Persistent exertional dyspnea (NYHA Class II) with suboptimal response to initial diuretic titration.',
    referralNote:
      'Patient reports intermittent crushing chest pain radiating to the left arm since early morning. Referring ECG shows new T-wave inversion in V4-V6. Pain improved from 8/10 to 5/10 after rest. SpO2 stable on room air.',
    clinicalQuestion:
      'Evaluate persistent exertional dyspnea and advise on further management.',
    acceptedAt: '',
    rejectionNote: '',
    consultationStatus: 'Pending',
    resultsPending: true,
    specialistNotes: {
      soap: {
        subjective: '',
        objective: '',
        assessment: '',
        plan: '',
      },
      clinicalFindings:
        'Persistent exertional dyspnea (NYHA Class II) with suboptimal response to initial diuretic titration.',
      specializedAssessment: '',
      treatmentPlan: '',
      priorNotesReview:
        'Primary care notes describe worsening exertional dyspnea and suboptimal response to initial diuretic titration.',
      advancedDiagnosis: '',
      diagnosticPlan: '',
    },
    diagnosis: '',
    recommendations: '',
    referralFeedback: '',
    supportingResults: [
      {
        id: 'cardio-sr-002',
        title: 'Primary clinic photos',
        summary: 'Paroxysmal nocturnal dyspnea and orthopnea with bilateral lower-extremity pitting edema and an audible S3 gallop.',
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
        'Bilateral lower-extremity edema with paroxysmal nocturnal dyspnea and reduced exercise tolerance.',
      allergies: ['Shellfish', 'Sulfonamide antibiotics'],
      medicalHistory: [
        'Essential hypertension (2019)',
        'Hyperlipidemia',
        'Stable angina (CCS Class II)',
      ],
      vitalSigns: {
        bloodPressure: '118/74 mmHg',
        heartRate: '84 bpm',
        temperature: '36.8 C',
        oxygenSaturation: '99%',
      },
      completeMedicalHistory: {
        activeDiseases: ['Essential hypertension', 'Hyperlipidemia', 'Stable angina'],
        allergies: ['Shellfish', 'Sulfonamide antibiotics'],
        pastDiseases:
          'Essential hypertension since 2019. Hyperlipidemia noted in adulthood. Stable angina (CCS Class II) diagnosed recently.',
        familyHistory: 'Mother has hypertension. Father has hyperlipidemia.',
        socialHistory: {
          smoking: 'Non-smoker',
          drinking: 'Rare',
          lifestyleNotes: 'Uses new food products intermittently. Exercises on weekends.',
        },
        surgeries: 'No previous surgeries reported.',
        currentMedications: [
          'Cetirizine 10 mg - As needed',
          'Hydrocortisone cream - Apply thin layer twice daily',
        ],
      },
      consultationHistory: [
        {
          id: 'hist-cardio-001',
          date: '2026-05-29',
          doctor: 'Dr. Lea Mendoza',
          department: 'Family Medicine',
          diagnosis: 'Essential hypertension flare',
          summary:
            'Reviewed lifestyle modifications, medication adherence, and blood pressure monitoring. Adjusted antihypertensive regimen as needed.',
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
      nurseNotes:
        'Patient reports persistent exertional dyspnea and fatigue on minimal exertion. No chest pain or palpitations. Recent weight gain noted. Edema in lower extremities.',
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
  },
  {
    id: 'cardio-ref-003',
    appointmentId: 'appt-cardio-adv-001',
    referralNumber: 'SP-REF-003',
    queueNumber: 'SP-REF-003',
    status: 'Completed',
    urgency: 'Urgent',
    department: 'Cardiology',
    scheduledDate: new Date().toISOString().slice(0, 10),
    scheduledTime: '8:45 AM',
    referringDoctor: 'Dr. Vaughn Uriel Balane',
    referringDepartment: 'Cardiovascular Services',
    referringFacility: 'OKIEDOC+ Heart Institute',
    reason:
      'Post-decompensation heart failure review with frequent nocturnal orthopnea and prior hospitalization for acute pulmonary edema.',
    referralNote:
      'Patient reports persistent shortness of breath and swelling in the legs after a recent hospitalization. Medication adherence and lifestyle modifications need review.',
    clinicalQuestion:
      'Perform post-hospitalization heart failure review and optimize management plan after recent decompensation.',
    acceptedAt: '08:45 AM',
    rejectionNote: '',
    consultationStatus: 'Completed',
    completedAt: '09:15 AM',
    resultsPending: false,
    specialistNotes: {
      soap: {
        subjective:
          'Parent reports recurrent exertional syncope, palpitations, and exercise-induced chest tightness despite recent cardiac clearance.',
        objective:
          'Patient appears alert; Grade II/VI systolic murmur noted at left sternal border, capillary refill <2 seconds, no peripheral edema.',
        assessment:
          'Suspected hypertrophic cardiomyopathy with recent symptomatic event, requiring further risk stratification',
        plan:
          'Schedule transthoracic echocardiogram, perform 24-hour Holter monitoring, limit strenuous activity, and follow up in 2 weeks to review diagnostic results',
      },
      clinicalFindings:
        'Grade II/VI systolic murmur at left sternal border; patient remains hemodynamically stable with normal pulses and no signs of heart failure.',
      specializedAssessment:
        'Suspected hypertrophic cardiomyopathy with recent symptomatic event, requiring further risk stratification.',
      treatmentPlan:
        'Schedule transthoracic echocardiogram, perform 24-hour Holter monitoring, limit strenuous activity, and follow up in 2 weeks to review diagnostic results.',
      priorNotesReview:
        'Reviewed ER discharge instructions, inhaler use history, and caregiver report of nighttime symptoms after the recent exacerbation.',
      advancedDiagnosis:
        'Suspected hypertrophic cardiomyopathy with recent symptomatic event, requiring further risk stratification.',
      diagnosticPlan:
        'No additional testing required now; monitor symptom frequency and reassess if controller response remains suboptimal.',
    },
    diagnosis:
      'Suspected hypertrophic cardiomyopathy with recent symptomatic event, requiring further risk stratification.',
    recommendations:
      'Schedule transthoracic echocardiogram, perform 24-hour Holter monitoring, limit strenuous activity, and follow up in 2 weeks to review diagnostic results.',
    referralFeedback:
      'Diagnostic plan and activity restrictions were discussed with the caregiver. Please review test results at follow-up.',
    supportingResults: [
      {
        id: 'cardio-sr-003',
        title: 'ER discharge summary',
        summary: 'Improved after nebulization; no cyanosis; referred for cardiology specialist follow-up.',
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
        'Exertional syncope and detected heart murmur in a child with suspected hypertrophic cardiomyopathy.',
      allergies: ['Dust mites', 'Egg'],
      medicalHistory: [
        'Suspected hypertrophic cardiomyopathy (2022)',
        'Multiple food allergies',
        'Prior PICU admission for status asthmaticus (2025)',
      ],
      vitalSigns: {
        bloodPressure: '102/64 mmHg',
        heartRate: '96 bpm',
        temperature: '36.8 C',
        oxygenSaturation: '97%',
      },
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
          department: 'Pediatrics',
          diagnosis: 'Suspected hypertrophic cardiomyopathy',
          summary:
            'Reinforced controller adherence and advised allergen reduction measures at home.',
        },
      ],
      nurseNotes:
        'Mother reports cough and wheeze worse at dawn and after play. No cyanosis, no fever. Inhaler technique reviewed at triage; child comfortable while speaking in full sentences.',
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
  },
  {
    id: 'cardio-ref-004',
    appointmentId: 'appt-cardio-adv-004',
    referralNumber: 'SP-REF-004',
    queueNumber: 'SP-REF-004',
    status: 'Approved',
    urgency: 'Urgent',
    department: 'Cardiology',
    scheduledDate: new Date().toISOString().slice(0, 10),
    scheduledTime: '2:00 PM',
    referringDoctor: 'Dr. Vaughn Uriel Balane',
    referringDepartment: 'Cardiovascular Services',
    referringFacility: 'OKIEDOC+ Heart Institute',
    reason:
      'Recurrent exertional palpitations with near-syncopal episodes and family history of myocardial infarction requiring cardiology risk stratification.',
    referralNote:
      'Patient reports palpitations and near-syncope during exertion with strong family history of MI. Referred for cardiology specialist consultation to assess cardiac risk and rule out structural or arrhythmogenic causes.',
    clinicalQuestion:
      'Cardiology risk stratification for recurrent exertional palpitations and near-syncope with family history of myocardial infarction.',
    acceptedAt: '01:50 PM',
    rejectionNote:
      '',
    consultationStatus: 'Approved',
    resultsPending: true,
    specialistNotes: {
      soap: {
        subjective: '',
        objective: '',
        assessment: '',
        plan: '',
      },
      clinicalFindings:
        'Referral withdrawn by patient after interim symptom improvement and inability to attend scheduled cardiology consultation and tests.',
      specializedAssessment: '',
      treatmentPlan: '',
      priorNotesReview:
        'Internal medicine follow-up documented frequent palpitations and exertional dyspnea but no focal cardiac deficits or recent trauma.',
      advancedDiagnosis: '',
      diagnosticPlan: '',
    },
    diagnosis: '',
    recommendations: '',
    referralFeedback: '',
    supportingResults: [
      {
        id: 'cardio-sr-001',
        title: 'Palpitations diary summary',
        summary: 'Reported four episodes of palpitations in the current week with associated exertional dyspnea.',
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
        'Recurrent exertional palpitations with near-syncopal episodes and a family history of myocardial infarction.',
      allergies: ['Latex'],
      medicalHistory: [
        'Chronic migraine with aura (2021)',
        'Autoimmune thyroiditis',
        'Medication-overuse headache concern',
      ],
      vitalSigns: {
        bloodPressure: '124/78 mmHg',
        heartRate: '80 bpm',
        temperature: '36.7 C',
        oxygenSaturation: '98%',
      },
      completeMedicalHistory: {
        activeDiseases: ['Chronic chest pressure  with exertional dyspnea', 'Autoimmune thyroiditis'],
        allergies: ['Latex'],
        pastDiseases:
          'Chronic chest pressure with exertional dyspnea since 2021. Medication-overuse headache concern discussed in previous visits.',
        familyHistory: 'Mother has migraine. Older sister has autoimmune thyroid disease.',
        socialHistory: {
          smoking: 'Non-smoker',
          drinking: 'Occasional',
          lifestyleNotes:
            'Works night shifts with irregular sleep schedule and frequent screen exposure.',
        },
        surgeries: 'No previous surgeries reported.',
        currentMedications: [
          'Sumatriptan 50 mg - As needed',
          'Levothyroxine 50 mcg - Once daily',
        ],
      },
      consultationHistory: [
        {
          id: 'hist-cardio-001',
          date: '2026-06-14',
          doctor: 'Dr. Martin Yulo',
          department: 'Cardiology',
          diagnosis: 'Chronic chest pressure with exertional dyspnea',
          summary:
            'Documented increasing episodes of chest pressure and recommended cardiology review plus palpitations diary tracking.',
        },
        {
          id: 'hist-cardio-002',
          date: '2026-01-08',
          doctor: 'Dr. Sofia Lim',
          department: 'Cardiology',
          diagnosis: 'Chronic chest pressure with exertional dyspnea',
          summary:
            'Started prophylactic therapy and advised lifestyle modifications, hydration, and limiting overexertion.',
        },
      ],
      nurseNotes:
        'The patient reports frequent palpitations during routine physical activities. They also note associated mild lightheadedness during these episodes.',
      prescriptions: [],
      labRequests: [],
      medicalCertificates: [],
      messages: [
        {
          id: 'msg-p4-1',
          type: 'system',
          text: 'Cardiology referral for Rina Villanueva was cancelled',
          time: '01:55 PM',
        },
        {
          id: 'msg-p4-2',
          type: 'patient',
          text: 'My chest pressure improved a bit this week, and I may not be able to attend the MRI schedule tomorrow.',
          time: '01:42 PM',
        },
        {
          id: 'msg-p4-3',
          type: 'doctor',
          text: 'I understand, Rina. We can reschedule your cardiology consultation and MRI for a later date when your symptoms are more persistent.',
          time: '01:44 PM',
        },
      ],
      requestDecisionNote:
        'Consultation request cancelled after patient withdrew due to symptom improvement and scheduling conflict.',
      consultationRequestStatus: 'Cancelled',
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
  return referralQueue.find((ref) => ref.id === id || ref.appointmentId === id);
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
  const approved = referralQueue.filter((r) => r.status === 'Approved').length;
  const completed = referralQueue.filter((r) => r.status === 'Completed').length;
  const cancelled = referralQueue.filter((r) => r.status === 'Cancelled').length;

  return { total, pending, approved, completed, cancelled };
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

  updateConsultationStatus(id, consultationStatus, rejectionNote = '') {
    const ref = requireReferral(id);
    const allowed = ['Approved', 'Completed', 'Cancelled'];
    if (!allowed.includes(consultationStatus)) {
      const error = new Error(`Invalid consultationStatus. Must be one of: ${allowed.join(', ')}`);
      error.statusCode = 400;
      throw error;
    }
    ref.status = consultationStatus;
    ref.consultationStatus = consultationStatus;
    if (consultationStatus === 'Completed') {
      ref.resultsPending = false;
      ref.completedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else {
      ref.resultsPending = consultationStatus === 'Approved';
      delete ref.completedAt;
    }
    if (consultationStatus === 'Cancelled' && rejectionNote) {
      ref.rejectionNote = rejectionNote;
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
