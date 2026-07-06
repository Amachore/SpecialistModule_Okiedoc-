const todayIso = new Date().toISOString().slice(0, 10);

function deepClone(value) {
  return JSON.parse(JSON.stringify(value));
}

const cardiologyReferrals = [
  {
    id: 'cardio-ref-001',
    referralNumber: 'CARD-REF-001',
    status: 'Accepted',
    urgency: 'Emergency',
    department: 'Cardiology',
    scheduledDate: todayIso,
    scheduledTime: '8:30 AM',
    acceptedAt: '8:10 AM',
    consultationStatus: 'In Progress',
    resultsPending: true,
    referringDoctor: 'Dr. Nina Velasco',
    referringDepartment: 'Internal Medicine',
    referringFacility: 'OKIEDOC+ South Campus',
    clinicalQuestion: 'Rule out unstable atrial flutter and recommend immediate rhythm management.',
    reason:
      'Severe palpitations with near-syncope, diaphoresis, and persistent irregular tachycardia. Referred for urgent rhythm assessment and advanced cardiology workup.',
    referralNote:
      'Initial ECG showed irregular narrow-complex tachycardia at 148 bpm. IV fluids started. Electrolytes sent. Patient remains symptomatic with exertional dizziness.',
    rejectionNote: '',
    specialistNotes: {
      priorNotesReview: '',
      advancedDiagnosis: '',
      diagnosticPlan: '',
    },
    diagnosis: '',
    recommendations: '',
    referralFeedback: '',
    supportingResults: [
      {
        id: 'sr-001',
        title: '12-lead ECG',
        summary: 'Irregular narrow-complex tachycardia, ventricular rate 148 bpm.',
        status: 'Reviewed',
      },
      {
        id: 'sr-002',
        title: 'Troponin I',
        summary: 'Within reference range; repeat level pending.',
        status: 'Pending',
      },
      {
        id: 'sr-003',
        title: 'Electrolyte panel',
        summary: 'Potassium 3.4 mmol/L, magnesium 1.7 mg/dL.',
        status: 'Reviewed',
      },
    ],
    patient: {
      id: 'cardio-patient-001',
      name: 'Isabel Navarro',
      initials: 'IN',
      age: 57,
      gender: 'Female',
      bloodType: 'A+',
      contact: '+63 917 204 1188',
      complaint: 'Severe palpitations with presyncope',
      allergies: ['Aspirin'],
      medicalHistory: ['Hypertension (2017)', 'Hyperthyroidism (2024)'],
      vitalSigns: {
        bloodPressure: '96/64 mmHg',
        heartRate: '148 bpm',
        temperature: '36.8 C',
        oxygenSaturation: '97%',
      },
      completeMedicalHistory: {
        activeDiseases: ['Hypertension', 'Hyperthyroidism'],
        allergies: ['Aspirin'],
        pastDiseases:
          'Hypertension diagnosed in 2017. Hyperthyroidism diagnosed in 2024 with intermittent medication non-adherence.',
        familyHistory: 'Older sister with atrial fibrillation. Father had ischemic heart disease.',
        socialHistory: {
          smoking: 'Non-smoker',
          drinking: 'Occasional',
          lifestyleNotes: 'High work stress, irregular sleep, and frequent caffeinated drinks during late shifts.',
        },
        surgeries: 'Cholecystectomy in 2015.',
        currentMedications: ['Losartan 50 mg - Once daily', 'Methimazole 5 mg - Once daily'],
      },
      consultationHistory: [
        {
          id: 'prior-cardio-001',
          date: '2026-06-18',
          doctor: 'Dr. Nina Velasco',
          department: 'Internal Medicine',
          diagnosis: 'Paroxysmal palpitations, likely supraventricular origin',
          summary:
            'Ordered ambulatory monitoring after intermittent symptomatic episodes. Patient advised to avoid stimulants and return if symptoms worsened.',
        },
        {
          id: 'prior-cardio-002',
          date: '2026-05-11',
          doctor: 'Dr. Martin Yulo',
          department: 'Emergency Medicine',
          diagnosis: 'Symptomatic tachycardia, resolved spontaneously',
          summary:
            'Observed for six hours. No ischemic change on serial ECGs. Discharged with outpatient cardiology referral recommendation.',
        },
      ],
    },
  },
  {
    id: 'cardio-ref-002',
    referralNumber: 'CARD-REF-002',
    status: 'Pending',
    urgency: 'Urgent',
    department: 'Cardiology',
    scheduledDate: todayIso,
    scheduledTime: '10:00 AM',
    acceptedAt: '',
    consultationStatus: 'Pending',
    resultsPending: false,
    referringDoctor: 'Dr. Lea Mendoza',
    referringDepartment: 'Family Medicine',
    referringFacility: 'Northview Primary Care',
    clinicalQuestion: 'Evaluate worsening heart failure symptoms and optimize diuretic / imaging plan.',
    reason:
      'Progressive orthopnea, bilateral pedal edema, and elevated BNP despite oral diuretics. Requesting specialist review for probable decompensated heart failure.',
    referralNote:
      'Chest radiograph shows mild pulmonary vascular congestion. Patient gains 3 kg over two weeks and now sleeps on three pillows.',
    rejectionNote: '',
    specialistNotes: {
      priorNotesReview: '',
      advancedDiagnosis: '',
      diagnosticPlan: '',
    },
    diagnosis: '',
    recommendations: '',
    referralFeedback: '',
    supportingResults: [
      {
        id: 'sr-004',
        title: 'BNP',
        summary: '1,180 pg/mL, markedly elevated.',
        status: 'Reviewed',
      },
      {
        id: 'sr-005',
        title: 'Chest radiograph',
        summary: 'Mild cardiomegaly with pulmonary vascular congestion.',
        status: 'Reviewed',
      },
      {
        id: 'sr-006',
        title: '2D Echo request',
        summary: 'Requested by referrer; not yet scheduled.',
        status: 'Pending',
      },
    ],
    patient: {
      id: 'cardio-patient-002',
      name: 'Rogelio Fernandez',
      initials: 'RF',
      age: 68,
      gender: 'Male',
      bloodType: 'O+',
      contact: '+63 918 602 4511',
      complaint: 'Shortness of breath, swelling, and sleeping difficulty',
      allergies: ['Sulfa drugs'],
      medicalHistory: ['Coronary artery disease (2020)', 'Type 2 Diabetes (2018)', 'CKD stage 3'],
      vitalSigns: {
        bloodPressure: '154/92 mmHg',
        heartRate: '106 bpm',
        temperature: '36.7 C',
        oxygenSaturation: '94%',
      },
      completeMedicalHistory: {
        activeDiseases: ['Coronary artery disease', 'Type 2 Diabetes', 'CKD stage 3'],
        allergies: ['Sulfa drugs'],
        pastDiseases:
          'Known ischemic cardiomyopathy with prior NSTEMI in 2020. Diabetes diagnosed in 2018. CKD stage 3 noted in 2025.',
        familyHistory: 'Mother had heart failure. Brother has diabetes and hypertension.',
        socialHistory: {
          smoking: 'Former smoker',
          drinking: 'None',
          lifestyleNotes: 'Retired seafarer. Reports reduced exercise tolerance and poor sodium restriction.',
        },
        surgeries: 'PCI with stent placement in 2020.',
        currentMedications: [
          'Furosemide 40 mg - Once daily',
          'Bisoprolol 5 mg - Once daily',
          'Aspirin substitute pending allergy history review',
        ],
      },
      consultationHistory: [
        {
          id: 'prior-cardio-003',
          date: '2026-06-21',
          doctor: 'Dr. Lea Mendoza',
          department: 'Family Medicine',
          diagnosis: 'Fluid overload, probable chronic heart failure exacerbation',
          summary:
            'Increased oral diuretic temporarily and advised urgent cardiology referral after persistent dyspnea and edema.',
        },
      ],
    },
  },
  {
    id: 'cardio-ref-003',
    referralNumber: 'CARD-REF-003',
    status: 'Accepted',
    urgency: 'Urgent',
    department: 'Cardiology',
    scheduledDate: todayIso,
    scheduledTime: '1:00 PM',
    acceptedAt: '11:30 AM',
    consultationStatus: 'Completed',
    completedAt: '2:15 PM',
    resultsPending: false,
    referringDoctor: 'Dr. Carla Yuson',
    referringDepartment: 'Emergency Medicine',
    referringFacility: 'OKIEDOC+ Main ER',
    clinicalQuestion: 'Assess syncope with suspected severe aortic stenosis and advise definitive disposition.',
    reason:
      'Syncope during exertion with systolic murmur and markedly reduced valve area on bedside echo. Referral accepted for definitive specialist assessment and return plan.',
    referralNote:
      'Bedside echo suggests severe calcific aortic stenosis. Patient stabilized in ER and referred for specialist management planning.',
    rejectionNote: '',
    specialistNotes: {
      priorNotesReview:
        'Reviewed ED note, bedside echo, and previous internal medicine follow-up documenting progressive exertional dizziness over six months.',
      advancedDiagnosis:
        'Clinical picture is consistent with symptomatic severe aortic stenosis with high risk for recurrent syncope.',
      diagnosticPlan:
        'Formal echocardiography confirmed severe stenosis. Coordinated admission advice and cardiothoracic surgery evaluation.',
    },
    diagnosis: 'Symptomatic severe aortic stenosis with exertional syncope',
    recommendations:
      'Admit for expedited valve intervention workup, telemetry monitoring, preload optimization, and cardiothoracic surgery referral.',
    referralFeedback:
      'Patient requires admission-level care and structural heart evaluation. Please avoid discharge and maintain telemetry while transfer arrangements proceed.',
    supportingResults: [
      {
        id: 'sr-007',
        title: 'Formal echocardiogram',
        summary: 'Valve area 0.8 cm2, mean gradient 46 mmHg, preserved EF.',
        status: 'Reviewed',
      },
      {
        id: 'sr-008',
        title: 'Serial troponins',
        summary: 'Negative.',
        status: 'Reviewed',
      },
    ],
    patient: {
      id: 'cardio-patient-003',
      name: 'Marta de Guzman',
      initials: 'MG',
      age: 73,
      gender: 'Female',
      bloodType: 'B+',
      contact: '+63 919 413 8856',
      complaint: 'Syncope while walking uphill',
      allergies: [],
      medicalHistory: ['Hypertension (2014)', 'Dyslipidemia (2019)'],
      vitalSigns: {
        bloodPressure: '110/70 mmHg',
        heartRate: '84 bpm',
        temperature: '36.5 C',
        oxygenSaturation: '98%',
      },
      completeMedicalHistory: {
        activeDiseases: ['Hypertension', 'Dyslipidemia'],
        allergies: [],
        pastDiseases: 'Progressive exertional dizziness documented since early 2026.',
        familyHistory: 'No early sudden cardiac death reported.',
        socialHistory: {
          smoking: 'Non-smoker',
          drinking: 'Rare',
          lifestyleNotes: 'Lives with daughter. Previously independent in daily activities.',
        },
        surgeries: 'No previous surgeries.',
        currentMedications: ['Amlodipine 5 mg - Once daily', 'Rosuvastatin 10 mg - Once nightly'],
      },
      consultationHistory: [
        {
          id: 'prior-cardio-004',
          date: '2026-06-09',
          doctor: 'Dr. Carla Yuson',
          department: 'Emergency Medicine',
          diagnosis: 'Exertional presyncope',
          summary:
            'Observed and discharged with outpatient imaging request before recurrence prompted urgent referral.',
        },
      ],
    },
  },
  {
    id: 'cardio-ref-004',
    referralNumber: 'CARD-REF-004',
    status: 'Pending',
    urgency: 'Normal',
    department: 'Cardiology',
    scheduledDate: todayIso,
    scheduledTime: '3:30 PM',
    acceptedAt: '',
    consultationStatus: 'Pending',
    resultsPending: false,
    referringDoctor: 'Dr. Hazel Tan',
    referringDepartment: 'Internal Medicine',
    referringFacility: 'Lakeside Medical Center',
    clinicalQuestion: 'Review persistent exertional chest heaviness in a patient with high coronary calcium score.',
    reason:
      'Patient with diabetes and longstanding dyslipidemia continues to report exertional chest heaviness despite initial anti-anginal therapy. Specialist review requested for ischemia workup planning.',
    referralNote:
      'Resting ECG is non-diagnostic. Coronary calcium score is markedly elevated. Functional testing has not yet been arranged.',
    rejectionNote: '',
    specialistNotes: {
      priorNotesReview: '',
      advancedDiagnosis: '',
      diagnosticPlan: '',
    },
    diagnosis: '',
    recommendations: '',
    referralFeedback: '',
    supportingResults: [
      {
        id: 'sr-009',
        title: 'Coronary calcium score',
        summary: 'Agatston score 612.',
        status: 'Reviewed',
      },
      {
        id: 'sr-010',
        title: 'Stress imaging request',
        summary: 'Pending scheduling.',
        status: 'Pending',
      },
    ],
    patient: {
      id: 'cardio-patient-004',
      name: 'Victor Pablo',
      initials: 'VP',
      age: 61,
      gender: 'Male',
      bloodType: 'AB+',
      contact: '+63 917 512 7714',
      complaint: 'Chest heaviness on exertion',
      allergies: ['Clopidogrel'],
      medicalHistory: ['Type 2 Diabetes (2016)', 'Dyslipidemia (2018)'],
      vitalSigns: {
        bloodPressure: '138/88 mmHg',
        heartRate: '78 bpm',
        temperature: '36.6 C',
        oxygenSaturation: '98%',
      },
      completeMedicalHistory: {
        activeDiseases: ['Type 2 Diabetes', 'Dyslipidemia'],
        allergies: ['Clopidogrel'],
        pastDiseases: 'Progressive effort intolerance reported over four months.',
        familyHistory: 'Father had coronary bypass surgery at age 63.',
        socialHistory: {
          smoking: 'Former smoker',
          drinking: 'Occasional',
          lifestyleNotes: 'Sedentary office work and inconsistent diet control.',
        },
        surgeries: 'No previous surgeries.',
        currentMedications: ['Metformin 1000 mg - Twice daily', 'Rosuvastatin 20 mg - Once nightly'],
      },
      consultationHistory: [
        {
          id: 'prior-cardio-005',
          date: '2026-06-24',
          doctor: 'Dr. Hazel Tan',
          department: 'Internal Medicine',
          diagnosis: 'Stable angina, for cardiology workup',
          summary:
            'Started initial anti-anginal therapy and referred for specialist-directed ischemia stratification.',
        },
      ],
    },
  },
  {
    id: 'cardio-ref-005',
    referralNumber: 'CARD-REF-005',
    status: 'Rejected',
    urgency: 'Normal',
    department: 'Cardiology',
    scheduledDate: todayIso,
    scheduledTime: '4:30 PM',
    acceptedAt: '',
    consultationStatus: 'Cancelled',
    resultsPending: false,
    referringDoctor: 'Dr. Paolo Neri',
    referringDepartment: 'Family Medicine',
    referringFacility: 'Barangay Telehealth Hub',
    clinicalQuestion: 'Review asymptomatic isolated sinus bradycardia.',
    reason:
      'Referral sent for resting heart rate of 56 bpm without symptoms or structural disease documentation.',
    referralNote:
      'Patient remains asymptomatic with normal blood pressure and no exertional intolerance. Referral appears to require further primary care workup first.',
    rejectionNote:
      'Returned to referrer: asymptomatic sinus bradycardia without syncope, chest pain, or structural heart findings can continue primary care monitoring first. Please repeat ECG and review medication contributors before re-referral if symptoms emerge.',
    specialistNotes: {
      priorNotesReview: '',
      advancedDiagnosis: '',
      diagnosticPlan: '',
    },
    diagnosis: '',
    recommendations: '',
    referralFeedback: '',
    supportingResults: [
      {
        id: 'sr-011',
        title: 'Resting ECG',
        summary: 'Sinus bradycardia at 56 bpm; no acute ischemic change.',
        status: 'Reviewed',
      },
    ],
    patient: {
      id: 'cardio-patient-005',
      name: 'Lucia Ramos',
      initials: 'LR',
      age: 32,
      gender: 'Female',
      bloodType: 'O-',
      contact: '+63 917 288 1940',
      complaint: 'Incidental low heart rate on annual exam',
      allergies: [],
      medicalHistory: [],
      vitalSigns: {
        bloodPressure: '112/72 mmHg',
        heartRate: '56 bpm',
        temperature: '36.4 C',
        oxygenSaturation: '99%',
      },
      completeMedicalHistory: {
        activeDiseases: [],
        allergies: [],
        pastDiseases: 'No significant past medical history.',
        familyHistory: 'No known premature cardiac disease.',
        socialHistory: {
          smoking: 'Non-smoker',
          drinking: 'None',
          lifestyleNotes: 'Recreational runner with good exercise tolerance.',
        },
        surgeries: 'No previous surgeries.',
        currentMedications: [],
      },
      consultationHistory: [],
    },
  },
];

export const mockReferralQueues = {
  Cardiologist: cardiologyReferrals,
};

export function getMockReferralsForSpecialist(specialty) {
  return deepClone(mockReferralQueues[specialty] || []);
}
