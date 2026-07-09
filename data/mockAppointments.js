const clone = (value) => JSON.parse(JSON.stringify(value));

export const APPOINTMENT_STATUSES = ['Pending', 'Approved', 'Completed', 'Cancelled'];

export const APPOINTMENT_STATUS_COLOR_MAP = {
  Pending: 'Yellow/Orange',
  Approved: 'Blue',
  Completed: 'Green',
  Cancelled: 'Red',
};

export const mockAppointments = [
  {
    id: 'appt-cardio-adv-001',
    queueNumber: 'SP-REF-001',
    consultationType: 'Video Consultation',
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
        pastDiseases: 'Paroxysmal atrial fibrillation diagnosed in 2023. Hypertension since 2018. Type 2 diabetes since 2020.',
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
    referringDoctorName: 'Dr. Vaughn Uriel Balane',
    referringDepartment: 'Cardiovascular Services',
    referringFacility: 'OKIEDOC+ Heart Institute',
    specialtyCategory: 'Cardiology',
    urgencyLevel: 'Emergency',
    appointmentDate: '2026-07-08T09:00:00.000Z',
    reasonForConsultation: 'Escalated chest pain with abnormal ECG from referring physician.',
    specialistNotes:
      'Escalated chest pain with abnormal ECG from referring physician. Needs urgent cardiology assessment for possible acute coronary syndrome versus ischemia-triggered arrhythmia.',
    status: 'Approved',
    statusColor: APPOINTMENT_STATUS_COLOR_MAP.Approved,
  },
  {
    id: 'appt-derma-adv-001',
    queueNumber: 'SP-REF-002',
    consultationType: 'In-Person Consultation',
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
        'Hypertension (2022)',
        'Anxiety disorder',
        'Family history of cardiac disease',
      ],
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
    referringDoctorName: 'Dr. Vaughn Uriel Balane',
    referringDepartment: 'Cardiovascular Services',
    referringFacility: 'OKIEDOC+ Heart Institute',
    specialtyCategory: 'Cardiology',
    urgencyLevel: 'Urgent',
    appointmentDate: '2026-07-08T11:30:00.000Z',
    reasonForConsultation:
      'Cardiology evaluation for lower-extremity edema, paroxysmal nocturnal dyspnea, and reduced exercise tolerance consistent with early heart failure.',
    specialistNotes:
      'Patient presenting with signs of possible decompensating heart failure including bilateral leg edema and nocturnal dyspnea. Urgent cardiology assessment required.',
    status: 'Pending',
    statusColor: APPOINTMENT_STATUS_COLOR_MAP.Pending,
  },
  {
    id: 'appt-pedia-adv-001',
    queueNumber: 'SP-REF-003',
    consultationType: 'Chat Consultation',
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
        'Patient reports palpitations and occasional shortness of breath during physical activity. Mother notes child tires easily compared to peers. No chest pain or syncope. Vital signs within normal limits for age.',
      vitalSigns: {
        bloodPressure: '112/68 mmHg',
        heartRate: '92 bpm',
        temperature: '36.8 C',
        oxygenSaturation: '98%',
      },
      allergies: ['Penicillin', 'Latex'],
      medicalHistory: [
        'Family history of congenital heart disease',
        'Exertional palpitations',
        'Growth monitoring follow-up',
      ],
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
      requestDecisionNote: 'Consultation completed. Cardiology specialist follow-up recommended.',
      consultationRequestStatus: 'Completed',
    },
    referringDoctorName: 'Dr. Vaughn Uriel Balane',
    referringDepartment: 'Cardiovascular Services',
    referringFacility: 'OKIEDOC+ Heart Institute',
    specialtyCategory: 'Cardiology',
    urgencyLevel: 'Urgent',
    appointmentDate: '2026-07-09T08:45:00.000Z',
    reasonForConsultation:
      'Pediatric cardiology evaluation for exertional syncope and detected cardiac murmur in a child with suspected hypertrophic cardiomyopathy.',
    specialistNotes:
      'Pediatric patient with Grade II/VI systolic murmur and exertional syncope. Hypertrophic cardiomyopathy workup required including echocardiogram and Holter monitoring.',
    status: 'Completed',
    statusColor: APPOINTMENT_STATUS_COLOR_MAP.Completed,
  },
  {
    id: 'appt-cardio-adv-004',
    queueNumber: 'SP-REF-004',
    consultationType: 'Video Consultation',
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
        'Patient reports palpitations during exertion and shortness of breath. Near-syncopal episodes noted during physical activity. Family history of MI is significant. No focal neurologic deficits. ECG obtained for cardiac rhythm assessment.',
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
        pastDiseases: 'Hypertension diagnosed in 2018. Family history of cardiac disease with paternal MI.',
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
            'Initial cardiac assessment for palpitations and near-syncope. ECG reviewed for baseline rhythm and ischemic changes. Referred for cardiology specialist consultation for risk stratification.',
        },
      ],
      soapNotes: {
        subjective:
          'Patient reports palpitations during physical exertion and near-syncopal episodes. Family history of myocardial infarction.',
        objective:
          'Vital signs reviewed. ECG obtained for cardiac rhythm assessment. No acute distress noted.',
        assessment: 'Patient with exertional palpitations and near-syncope requiring cardiology risk stratification',
        plan: 'ECG and echocardiography recommended. Holter monitoring for arrhythmia detection. Cardiology specialist consultation for risk stratification.',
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
          text: 'Doctor, I experience heart palpitations especially when I climb stairs or exercise, and once I nearly fainted.',
          time: '01:52 PM',
        },
        {
          id: 'm-cardio-3',
          type: 'doctor',
          text: 'That near-fainting episode is important. We need to evaluate your heart rhythm and rule out any structural causes.',
          time: '01:53 PM',
        },
      ],
      requestDecisionNote: 'Approved for cardiology specialist consultation.',
      consultationRequestStatus: 'Approved',
    },
    referringDoctorName: 'Dr. Vaughn Uriel Balane',
    referringDepartment: 'Cardiovascular Services',
    referringFacility: 'OKIEDOC+ Heart Institute',
    specialtyCategory: 'Cardiology',
    urgencyLevel: 'Urgent',
    appointmentDate: '2026-07-09T14:00:00.000Z',
    reasonForConsultation:
      'Cardiology risk stratification for recurrent exertional palpitations with near-syncopal episodes and family history of myocardial infarction.',
    specialistNotes:
      'Patient with recurrent exertional palpitations and near-syncope. Significant family history of MI noted. ECG, echocardiogram, and Holter monitoring required for arrhythmia and structural workup.',
    status: 'Approved',
    statusColor: APPOINTMENT_STATUS_COLOR_MAP.Approved,
  },
];

export function getMockAppointmentsResponse() {
  return clone(mockAppointments);
}

export function getMockAppointmentByIdResponse(id) {
  const appointment = mockAppointments.find((item) => item.id === id);
  return appointment ? clone(appointment) : null;
}

export const mockAppointmentEndpointResponses = {
  'GET /api/appointments': getMockAppointmentsResponse,
  'GET /api/appointments/:id': getMockAppointmentByIdResponse,
};
