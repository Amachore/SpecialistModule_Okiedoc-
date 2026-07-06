const { sanitizeInput } = require('../middleware/validation');
const {
  SPECIALIST_NAME,
  SPECIALIST_DEPARTMENTS,
  APPOINTMENT_STATUSES,
} = require('./specialistConfig');

const specialistRoster = SPECIALIST_DEPARTMENTS.map((department, index) => ({
  id: `balane-${department.toLowerCase()}`,
  specialistName: SPECIALIST_NAME,
  department,
  role: 'Specialist',
  licenseNumber: `SP-BALANE-2026-00${index + 1}`,
}));

const appointments = [
  {
    id: 'appt-cardio-001',
    patientId: 'patient-001',
    patientName: 'Miguel Santos',
    careProviderRole: 'Specialist',
    assignedSpecialist: SPECIALIST_NAME,
    department: 'Cardiology',
    reasonForConsultation: 'Escalated chest pain with abnormal ECG from referring physician.',
    status: 'Pending',
    specialistFinalNotes: null,
    createdAt: '2026-07-01T08:00:00.000Z',
    updatedAt: '2026-07-01T08:00:00.000Z',
  },
  {
    id: 'appt-derma-001',
    patientId: 'patient-002',
    patientName: 'Angela Cruz',
    careProviderRole: 'Specialist',
    assignedSpecialist: SPECIALIST_NAME,
    department: 'Dermatology',
    reasonForConsultation: 'Progressive atopic dermatitis not responding to primary treatment.',
    status: 'Approved',
    specialistFinalNotes: null,
    createdAt: '2026-07-02T09:10:00.000Z',
    updatedAt: '2026-07-02T10:00:00.000Z',
  },
  {
    id: 'appt-pedia-001',
    patientId: 'patient-003',
    patientName: 'Noah Reyes',
    careProviderRole: 'Specialist',
    assignedSpecialist: SPECIALIST_NAME,
    department: 'Pediatrics',
    reasonForConsultation: 'Recurrent wheezing episodes requiring specialist pediatric review.',
    status: 'Completed',
    specialistFinalNotes: {
      specialistClinicalFindings: 'Mild expiratory wheezing noted; no cyanosis; stable vitals.',
      specializedDiagnosis: 'Pediatric reactive airway disease, mild persistent pattern.',
      recommendationsToReferrer:
        'Continue controller inhaler, provide trigger avoidance counseling, and review in 2 weeks.',
    },
    createdAt: '2026-07-03T07:30:00.000Z',
    updatedAt: '2026-07-03T12:40:00.000Z',
    completedAt: '2026-07-03T12:40:00.000Z',
  },
  {
    id: 'appt-neuro-001',
    patientId: 'patient-004',
    patientName: 'Rina Villanueva',
    careProviderRole: 'Specialist',
    assignedSpecialist: SPECIALIST_NAME,
    department: 'Neurology',
    reasonForConsultation: 'Persistent migraine with aura despite prophylactic medication trial.',
    status: 'Cancelled',
    specialistFinalNotes: null,
    createdAt: '2026-07-04T06:45:00.000Z',
    updatedAt: '2026-07-04T07:20:00.000Z',
  },
];

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function makeId(prefix) {
  return `${prefix}-${Date.now()}-${Math.round(Math.random() * 1000)}`;
}

function createError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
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
