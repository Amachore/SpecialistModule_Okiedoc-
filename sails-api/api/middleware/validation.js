const Joi = require('joi');
const {
  SPECIALIST_DEPARTMENTS,
  APPOINTMENT_STATUSES,
} = require('../services/specialistConfig');

function sendValidationError(res, details) {
  const payload = {
    error: 'Validation failed',
    code: 'VALIDATION_ERROR',
    details,
  };

  if (typeof res.badRequest === 'function') {
    return res.badRequest(payload);
  }

  return res.status(400).json(payload);
}

function validateRequest(schema) {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body || {}, {
      abortEarly: false,
      stripUnknown: true,
      convert: true,
    });

    if (error) {
      const details = error.details.map((item) => item.message).join('; ');

      try {
        const { Logger } = require('../utils/logger');
        const logger = new Logger('Validation');

        logger.warn('[VALIDATION] Request validation failed', {
          path: req.path,
          method: req.method,
          errors: details,
          ip: req.ip,
        });
      } catch (loggerError) {
        // Validation must not fail just because logging is unavailable.
      }

      return sendValidationError(res, details);
    }

    req.body = sanitizeInput(value);
    return next();
  };
}

const idSchema = Joi.string().trim().max(100);
const shortText = (max = 100) => Joi.string().trim().max(max);
const optionalShortText = (max = 100) => shortText(max).allow('').optional();
const statusSchema = Joi.string().valid('Waiting', 'In Consultation', 'Completed');
const consultationRequestStatusSchema = Joi.string().valid('Pending', 'Approved', 'Cancelled');
const billingStatusSchema = Joi.string().valid(
  'Overdue',
  'Pending',
  'HMO Pending',
  'Processing',
  'Paid',
  'Failed'
);
const specialistDepartmentSchema = Joi.string().valid(...SPECIALIST_DEPARTMENTS);
const specialistAppointmentStatusSchema = Joi.string().valid(...APPOINTMENT_STATUSES);
const specialistRoleSchema = Joi.string().valid('Specialist');

const passwordSchema = Joi.string()
  .min(8)
  .max(128)
  .required()
  .pattern(/[A-Z]/, 'uppercase')
  .pattern(/[a-z]/, 'lowercase')
  .pattern(/[0-9]/, 'digit')
  .pattern(/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/, 'special')
  .messages({
    'string.min': 'Password must be at least 8 characters',
    'string.max': 'Password cannot exceed 128 characters',
    'string.pattern.name': 'Password must contain at least one {#name}',
    'any.required': 'Password is required',
  });

const availabilitySchema = Joi.object({
  id: idSchema.optional(),
  day: shortText(100).required(),
  hours: shortText(100).required(),
  active: Joi.boolean().required(),
}).unknown(false);

const soapNotesSchema = Joi.object({
  subjective: optionalShortText(3000),
  objective: optionalShortText(3000),
  assessment: optionalShortText(3000),
  plan: optionalShortText(3000),
}).unknown(false);

const specialistSoapSchema = Joi.object({
  subjective: optionalShortText(4000),
  objective: optionalShortText(4000),
  assessment: optionalShortText(1000),
  plan: optionalShortText(5000),
}).unknown(false);

const specialistNotesSchema = Joi.object({
  soap: specialistSoapSchema.optional(),
  clinicalFindings: optionalShortText(4000),
  specializedAssessment: optionalShortText(1000),
  treatmentPlan: optionalShortText(5000),
  priorNotesReview: optionalShortText(4000),
  advancedDiagnosis: optionalShortText(1000),
  diagnosticPlan: optionalShortText(5000),
})
  .min(1)
  .unknown(false);

const specialistResultsSchema = Joi.object({
  diagnosis: optionalShortText(1000),
  recommendations: optionalShortText(5000),
  referralFeedback: optionalShortText(5000),
})
  .min(1)
  .unknown(false);

const specialistSchedulePatchSchema = Joi.object({
  availability: Joi.array().items(availabilitySchema).max(14).optional(),
  directBookingsEnabled: Joi.boolean().optional(),
})
  .min(1)
  .unknown(false);

const completeMedicalHistorySchema = Joi.object({
  activeDiseases: Joi.array().items(shortText(200)).max(100).optional(),
  allergies: Joi.array().items(shortText(200)).max(100).optional(),
  pastDiseases: optionalShortText(3000),
  familyHistory: optionalShortText(3000),
  socialHistory: Joi.object({
    smoking: optionalShortText(500),
    drinking: optionalShortText(500),
    lifestyleNotes: optionalShortText(3000),
  }).unknown(false).optional(),
  surgeries: optionalShortText(3000),
  currentMedications: Joi.array().items(shortText(300)).max(100).optional(),
}).unknown(false);

const prescriptionSchema = Joi.object({
  id: idSchema.optional(),
  medicationName: shortText(200).required(),
  dosage: shortText(100).required(),
  frequency: shortText(100).required(),
  duration: shortText(100).required(),
  instructions: optionalShortText(500),
}).unknown(false);

const labRequestSchema = Joi.object({
  id: idSchema.optional(),
  testName: shortText(200).required(),
  reason: optionalShortText(500),
  priority: Joi.string().valid('Routine', 'Urgent').optional(),
  urgency: Joi.string().valid('Routine', 'Urgent').optional(),
  notes: optionalShortText(1000),
}).unknown(false);

const medicalCertificateSchema = Joi.object({
  id: idSchema.optional(),
  patientName: optionalShortText(200),
  certificateType: optionalShortText(100),
  diagnosis: optionalShortText(200),
  restDays: optionalShortText(20),
  issuedDate: Joi.alternatives().try(Joi.date(), optionalShortText(40)).optional(),
  expiryDate: Joi.alternatives().try(Joi.date(), optionalShortText(40)).optional(),
  remarks: optionalShortText(500),
  notes: optionalShortText(500),
}).unknown(false);

const messageSchema = Joi.object({
  id: idSchema.optional(),
  type: Joi.string().valid('patient', 'doctor', 'system').required(),
  text: shortText(2000).required(),
  time: optionalShortText(40),
}).unknown(false);

const referralSchema = Joi.object({
  id: idSchema.optional(),
  type: Joi.string().valid('specialist', 'therapist', 'hospital', 'diagnostic').optional(),
  referralType: Joi.string().valid('specialist', 'therapist', 'hospital', 'diagnostic').optional(),
  department: shortText(100).required(),
  urgency: Joi.string().valid('Normal', 'Urgent', 'Emergency').optional(),
  reason: optionalShortText(500),
  notes: optionalShortText(1500),
  specialistName: optionalShortText(200),
  status: optionalShortText(50),
  createdAt: optionalShortText(60),
  timestamp: optionalShortText(60),
}).or('type', 'referralType').unknown(false);

const consultationHistorySchema = Joi.object({
  id: idSchema.optional(),
  date: shortText(40).required(),
  doctor: shortText(200).required(),
  department: shortText(100).required(),
  diagnosis: shortText(500).required(),
  summary: shortText(2000).required(),
}).unknown(false);

const vitalSignsSchema = Joi.object({
  bloodPressure: optionalShortText(40),
  heartRate: optionalShortText(40),
  temperature: optionalShortText(40),
  oxygenSaturation: optionalShortText(40),
}).unknown(false);

const doctorPatchSchema = Joi.object({
  id: idSchema.optional(),
  name: optionalShortText(200),
  firstName: optionalShortText(100),
  lastName: optionalShortText(100),
  initials: optionalShortText(10),
  specialty: optionalShortText(100),
  hospital: optionalShortText(150),
  clinicFacility: optionalShortText(150),
  contact: Joi.string().trim().pattern(/^[0-9+\-().\s]+$/).max(20).optional(),
  mobileNumber: Joi.string().trim().pattern(/^[0-9+\-().\s]+$/).max(20).optional(),
  email: Joi.string().email().lowercase().max(256).optional(),
  licenseNumber: optionalShortText(50),
  status: Joi.string().valid('Available', 'Busy', 'Offline', 'Inactive').optional(),
  accountStatus: Joi.string().valid('Active', 'Inactive').optional(),
  directBookingsEnabled: Joi.boolean().optional(),
  availability: Joi.array().items(availabilitySchema).max(14).optional(),
}).min(1).unknown(false);

const patientPatchSchema = Joi.object({
  id: idSchema.optional(),
  queueNumber: optionalShortText(40),
  name: optionalShortText(200),
  initials: optionalShortText(10),
  age: Joi.number().integer().min(0).max(130).optional(),
  gender: optionalShortText(50),
  bloodType: optionalShortText(10),
  contact: Joi.string().trim().pattern(/^[0-9+\-().\s]+$/).max(20).optional(),
  specialty: optionalShortText(100),
  consultationType: optionalShortText(100),
  status: statusSchema.optional(),
  consultationRequestStatus: consultationRequestStatusSchema.optional(),
  requestDecisionNote: optionalShortText(2000),
  triagedTime: optionalShortText(40),
  complaint: optionalShortText(1000),
  allergies: Joi.array().items(shortText(200)).max(50).optional(),
  medicalHistory: Joi.array().items(shortText(500)).max(100).optional(),
  completeMedicalHistory: completeMedicalHistorySchema.optional(),
  vitalSigns: vitalSignsSchema.optional(),
  nurseNotes: optionalShortText(2000),
  recordsShared: Joi.boolean().optional(),
  soapNotes: soapNotesSchema.optional(),
  referrals: Joi.array().items(referralSchema).max(100).optional(),
  consultationHistory: Joi.array().items(consultationHistorySchema).max(200).optional(),
  prescriptions: Joi.array().items(prescriptionSchema).max(100).optional(),
  labRequests: Joi.array().items(labRequestSchema).max(100).optional(),
  medicalCertificates: Joi.array().items(medicalCertificateSchema).max(20).optional(),
  messages: Joi.array().items(messageSchema).max(500).optional(),
  labRequestInstructions: optionalShortText(1000),
}).min(1).unknown(false);

const billingPatchSchema = Joi.object({
  id: idSchema.optional(),
  ticketId: optionalShortText(40),
  patientName: optionalShortText(200),
  consultationType: optionalShortText(100),
  status: billingStatusSchema.optional(),
  outstandingBalance: Joi.number().min(0).optional(),
  amountPaid: Joi.number().min(0).optional(),
  billableServices: Joi.array().items(shortText(100)).max(100).optional(),
  invoiceDate: optionalShortText(40),
  lastReminderSent: optionalShortText(40),
  paidAt: optionalShortText(40),
  lastAction: optionalShortText(100),
  lastActionAt: optionalShortText(60),
}).min(1).unknown(false);

const schemas = {
  login: Joi.object({
    identifier: shortText(256).required().messages({
      'any.required': 'Email or Doctor ID is required',
      'string.empty': 'Email or Doctor ID cannot be empty',
    }),
    password: Joi.string().min(8).max(128).required().messages({
      'string.min': 'Password must be at least 8 characters',
      'any.required': 'Password is required',
    }),
  }).unknown(false),

  registerDoctor: Joi.object({
    email: Joi.string().email().required().lowercase().max(256),
    password: passwordSchema,
    firstName: shortText(100).required(),
    lastName: shortText(100).required(),
    specialty: optionalShortText(100),
    licenseNumber: shortText(50).required(),
  }).unknown(false),

  changePassword: Joi.object({
    currentPassword: Joi.string().required().max(128),
    newPassword: passwordSchema,
    confirmPassword: Joi.string().required().valid(Joi.ref('newPassword')).messages({
      'any.only': 'Passwords do not match',
    }),
  }).unknown(false),

  updateDoctor: doctorPatchSchema,
  updatePatient: patientPatchSchema,
  updatePatientStatus: patientPatchSchema.keys({
    status: statusSchema.required().messages({
      'any.required': 'Status is required',
      'any.only': 'Invalid status value',
    }),
  }),
  updateSoap: soapNotesSchema.min(1),
  addPrescription: prescriptionSchema,
  updatePrescription: prescriptionSchema.fork(
    ['medicationName', 'dosage', 'frequency', 'duration'],
    (schema) => schema.optional()
  ).min(1),
  addLabRequest: labRequestSchema,
  updateCertificate: medicalCertificateSchema.min(1),
  addMessage: messageSchema,
  addReferral: referralSchema,
  updateBilling: billingPatchSchema,
  specialistRejectReferral: Joi.object({
    rejectionNote: shortText(500).required(),
  }).unknown(false),
  specialistUpdateConsultationNotes: specialistNotesSchema,
  specialistUpdateConsultationResults: specialistResultsSchema,
  specialistUpdateConsultationStatus: Joi.object({
    consultationStatus: Joi.string().valid('Approved', 'Completed', 'Cancelled').required(),
    rejectionNote: optionalShortText(500),
  }).unknown(false),
  specialistUpdateSchedule: specialistSchedulePatchSchema,
  billingAction: Joi.object({
    action: Joi.string()
      .trim()
      .max(100)
      .valid(
        'invoice',
        'payment',
        'refund',
        'View Invoice',
        'Resend Link',
        'Follow-up',
        'Escalate to Admin Billing'
      )
      .required(),
    details: Joi.object().optional(),
  }).unknown(false),
  createSpecialistAppointment: Joi.object({
    patientId: idSchema.required(),
    patientName: shortText(200).required(),
    careProviderRole: specialistRoleSchema.required(),
    assignedSpecialist: optionalShortText(200),
    department: specialistDepartmentSchema.required(),
    reasonForConsultation: shortText(2000).required(),
    status: Joi.string().valid('Pending').optional(),
  }).unknown(false),
  updateSpecialistAppointmentStatus: Joi.object({
    status: specialistAppointmentStatusSchema.required(),
    careProviderRole: specialistRoleSchema.optional(),
    specialistClinicalFindings: optionalShortText(5000),
    specializedDiagnosis: optionalShortText(5000),
    recommendationsToReferrer: optionalShortText(5000),
  })
    .when(Joi.object({ status: Joi.valid('Completed') }).unknown(), {
      then: Joi.object({
        status: Joi.valid('Completed').required(),
        careProviderRole: specialistRoleSchema.optional(),
        specialistClinicalFindings: shortText(5000).required(),
        specializedDiagnosis: shortText(5000).required(),
        recommendationsToReferrer: shortText(5000).required(),
      }).unknown(false),
      otherwise: Joi.object({
        status: Joi.string().valid('Pending', 'Approved', 'Cancelled').required(),
        careProviderRole: specialistRoleSchema.optional(),
      }).unknown(false),
    }),
};

function sanitizeInput(input) {
  if (typeof input === 'string') {
    return input
      .replace(/<script[^>]*>.*?<\/script>/gi, '')
      .replace(/on\w+\s*=/gi, '')
      .replace(/javascript:/gi, '')
      .replace(/\0/g, '')
      .trim();
  }

  if (Array.isArray(input)) {
    return input.map((value) => sanitizeInput(value));
  }

  if (typeof input === 'object' && input !== null) {
    const sanitized = {};
    for (const [key, value] of Object.entries(input)) {
      sanitized[key] = sanitizeInput(value);
    }
    return sanitized;
  }

  return input;
}

module.exports = {
  validateRequest,
  schemas,
  sanitizeInput,
};
