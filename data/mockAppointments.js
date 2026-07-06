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
    patientDetails: {
      name: 'Miguel Santos',
      age: 58,
      gender: 'Male',
      medicalHistory: [
        'Paroxysmal atrial fibrillation (2023)',
        'Hypertension (2018)',
        'Type 2 Diabetes Mellitus (2020)',
      ],
    },
    referringDoctorName: 'Dr. Nina Velasco',
    specialtyCategory: 'Cardiology',
    urgencyLevel: 'Emergency',
    appointmentDate: '2026-07-08T09:00:00.000Z',
    specialistNotes:
      'Referred for severe symptomatic arrhythmia with hypotensive episodes. Requires urgent rhythm stabilization and electrophysiology review.',
    status: 'Pending',
    statusColor: APPOINTMENT_STATUS_COLOR_MAP.Pending,
  },
  {
    id: 'appt-derma-adv-001',
    patientDetails: {
      name: 'Angela Cruz',
      age: 31,
      gender: 'Female',
      medicalHistory: [
        'Atopic dermatitis since childhood',
        'Allergic rhinitis',
        'Intermittent systemic steroid exposure (2025)',
      ],
    },
    referringDoctorName: 'Dr. Lea Mendoza',
    specialtyCategory: 'Dermatology',
    urgencyLevel: 'Urgent',
    appointmentDate: '2026-07-08T11:30:00.000Z',
    specialistNotes:
      'Severe cystic eczema flare with diffuse excoriations and secondary impetiginization risk; prior topical regimen failed.',
    status: 'Approved',
    statusColor: APPOINTMENT_STATUS_COLOR_MAP.Approved,
  },
  {
    id: 'appt-pedia-adv-001',
    patientDetails: {
      name: 'Noah Reyes',
      age: 9,
      gender: 'Male',
      medicalHistory: [
        'Moderate persistent asthma (2022)',
        'Multiple food allergies',
        'Prior PICU admission for status asthmaticus (2025)',
      ],
    },
    referringDoctorName: 'Dr. Carla Yuson',
    specialtyCategory: 'Pediatrics',
    urgencyLevel: 'Urgent',
    appointmentDate: '2026-07-09T08:45:00.000Z',
    specialistNotes:
      'Post-exacerbation pediatric pulmonary review completed. Step-up controller therapy and home action plan reinforced with caregiver.',
    status: 'Completed',
    statusColor: APPOINTMENT_STATUS_COLOR_MAP.Completed,
  },
  {
    id: 'appt-neuro-adv-001',
    patientDetails: {
      name: 'Rina Villanueva',
      age: 46,
      gender: 'Female',
      medicalHistory: [
        'Chronic migraine with aura (2021)',
        'Autoimmune thyroiditis',
        'Medication-overuse headache concern',
      ],
    },
    referringDoctorName: 'Dr. Martin Yulo',
    specialtyCategory: 'Neurology',
    urgencyLevel: 'Normal',
    appointmentDate: '2026-07-09T14:00:00.000Z',
    specialistNotes:
      'Referral withdrawn by patient after interim symptom improvement and inability to attend scheduled MRI and specialist visit.',
    status: 'Cancelled',
    statusColor: APPOINTMENT_STATUS_COLOR_MAP.Cancelled,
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
