/**
 * OKIEDOC+ Specialist Module — Sails.js Controller
 * Module Author: Lopez (Specialist Workflow)
 *
 * Handles all /api/specialist/* REST endpoints.
 * Architecture mirrors DoctorDashboardController — same sendError/requireBody helpers,
 * JWT auth via auth.js middleware, Joi validation via validation.js schemas,
 * and sanitizeInput applied to all free-text specialist inputs before store writes.
 */

const specialistStore = require('../services/specialistStore');
const { sanitizeInput } = require('../middleware/validation');
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'OkieDocMidtermSecret2026';

function sendError(res, error) {
  if (error.statusCode === 404) {
    return res.notFound({ error: error.message });
  }
  if (error.statusCode === 400) {
    return res.badRequest({ error: error.message });
  }
  return res.serverError({ error: error.message || 'Unexpected server error' });
}

function requireBody(req) {
  return req.body && Object.keys(req.body).length > 0 ? req.body : {};
}

/**
 * Sanitize all free-text fields in specialist notes / results payloads
 * before they reach the store layer.
 */
function sanitizeSpecialistNotes(notes = {}) {
  const soap = notes.soap || {};
  return {
    soap: {
      subjective: sanitizeInput(soap.subjective || ''),
      objective: sanitizeInput(soap.objective || ''),
      assessment: sanitizeInput(soap.assessment || ''),
      plan: sanitizeInput(soap.plan || ''),
    },
    clinicalFindings: sanitizeInput(notes.clinicalFindings || ''),
    specializedAssessment: sanitizeInput(notes.specializedAssessment || ''),
    treatmentPlan: sanitizeInput(notes.treatmentPlan || ''),
    priorNotesReview: sanitizeInput(notes.priorNotesReview || ''),
    advancedDiagnosis: sanitizeInput(notes.advancedDiagnosis || ''),
    diagnosticPlan: sanitizeInput(notes.diagnosticPlan || ''),
  };
}

function sanitizeResults(results = {}) {
  return {
    diagnosis: sanitizeInput(results.diagnosis || ''),
    recommendations: sanitizeInput(results.recommendations || ''),
    referralFeedback: sanitizeInput(results.referralFeedback || ''),
  };
}

module.exports = {
  /** GET /api/specialist/health */
  health(req, res) {
    return res.json({
      status: 'ok',
      service: 'OKIEDOC+ Specialist Workflow API',
      timestamp: new Date().toISOString(),
    });
  },

  /** POST /api/specialist/auth/login */
  login(req, res) {
    const { identifier, password } = requireBody(req);

    if (!identifier || !password) {
      return res.badRequest({ error: 'Identifier and password are required.' });
    }

    const normalizedIdentifier = String(identifier).toLowerCase().trim();
    const specialist = specialistStore.getSpecialist();
    const allowedIdentifiers = [
      String(specialist.email || '').toLowerCase(),
      'specialist.balane@hqclinic.ph',
    ].filter(Boolean);
    const expectedPassword = process.env.SPECIALIST_LOGIN_PASSWORD || 'doctor123';

    if (!allowedIdentifiers.includes(normalizedIdentifier) || String(password) !== expectedPassword) {
      return res.unauthorized({ error: 'Invalid credentials.' });
    }

    const token = jwt.sign(
      {
        userId: specialist.id,
        doctorId: specialist.id,
        email: specialist.email,
        role: 'Specialist',
      },
      JWT_SECRET,
      {
        algorithm: 'HS256',
        issuer: process.env.JWT_ISSUER || 'okiedoc-dashboard',
        audience: process.env.JWT_AUDIENCE || 'okiedoc-app',
        expiresIn: process.env.JWT_EXPIRES_IN || '15m',
      }
    );

    return res.json({
      token,
      ...specialistStore.getBootstrap(),
    });
  },

  /** GET /api/specialist/bootstrap */
  bootstrap(req, res) {
    return res.json(specialistStore.getBootstrap());
  },

  /** GET /api/specialist/summary */
  summary(req, res) {
    return res.json(specialistStore.getSummary());
  },

  /** GET /api/specialist/profile */
  getSpecialist(req, res) {
    return res.json(specialistStore.getSpecialist());
  },

  /** PATCH /api/specialist/profile */
  updateSpecialist(req, res) {
    try {
      const patch = sanitizeInput(requireBody(req));
      return res.json(specialistStore.updateSpecialist(patch));
    } catch (error) {
      return sendError(res, error);
    }
  },

  /** GET /api/specialist/referrals */
  listReferrals(req, res) {
    return res.json(specialistStore.listReferrals(req.query.status));
  },

  /** GET /api/specialist/referrals/:id */
  getReferral(req, res) {
    try {
      return res.json(specialistStore.getReferral(req.params.id));
    } catch (error) {
      return sendError(res, error);
    }
  },

  /**
   * POST /api/specialist/referrals/:id/accept
   * Accepts a pending referral, setting status → Accepted and consultationStatus → In Progress.
   */
  acceptReferral(req, res) {
    try {
      return res.json(specialistStore.acceptReferral(req.params.id));
    } catch (error) {
      return sendError(res, error);
    }
  },

  /**
   * POST /api/specialist/referrals/:id/reject
   * Rejects a pending referral. Body: { rejectionNote: string }
   * rejectionNote is required and sanitized before storage.
   */
  rejectReferral(req, res) {
    try {
      const { rejectionNote } = requireBody(req);

      if (!rejectionNote || !String(rejectionNote).trim()) {
        return res.badRequest({ error: 'A rejection note is required when rejecting a referral.' });
      }

      const sanitizedNote = sanitizeInput(String(rejectionNote).trim());
      return res.json(specialistStore.rejectReferral(req.params.id, sanitizedNote));
    } catch (error) {
      return sendError(res, error);
    }
  },

  /**
   * PATCH /api/specialist/referrals/:id/notes
   * Update specialist clinical notes for an accepted referral.
   * Body: { clinicalFindings, specializedAssessment, treatmentPlan }
   * All fields sanitized via sanitizeInput before write.
   */
  updateConsultationNotes(req, res) {
    try {
      const sanitizedNotes = sanitizeSpecialistNotes(requireBody(req));
      return res.json(specialistStore.updateConsultationNotes(req.params.id, sanitizedNotes));
    } catch (error) {
      return sendError(res, error);
    }
  },

  /**
   * PATCH /api/specialist/referrals/:id/results
   * Document diagnosis, recommendations, and feedback to referring physician.
   * Body: { diagnosis, recommendations, referralFeedback }
   * All fields sanitized via sanitizeInput before write.
   */
  updateConsultationResults(req, res) {
    try {
      const sanitizedResults = sanitizeResults(requireBody(req));
      return res.json(specialistStore.updateConsultationResults(req.params.id, sanitizedResults));
    } catch (error) {
      return sendError(res, error);
    }
  },

  /**
   * PATCH /api/specialist/referrals/:id/status
   * Update the consultationStatus. Body: { consultationStatus: 'In Progress'|'Completed'|'Cancelled' }
   */
  updateConsultationStatus(req, res) {
    try {
      const { consultationStatus } = requireBody(req);

      if (!consultationStatus) {
        return res.badRequest({ error: 'consultationStatus is required.' });
      }

      return res.json(specialistStore.updateConsultationStatus(req.params.id, consultationStatus));
    } catch (error) {
      return sendError(res, error);
    }
  },

  /**
   * GET /api/specialist/schedule
   * Returns current availability slots and directBookingsEnabled toggle.
   */
  getSchedule(req, res) {
    const { availability, directBookingsEnabled } = specialistStore.getSpecialist();
    return res.json({ availability, directBookingsEnabled });
  },

  /**
   * PATCH /api/specialist/schedule
   * Update availability slots and/or directBookingsEnabled.
   * Body: { availability?: AvailabilitySlot[], directBookingsEnabled?: boolean }
   */
  updateSchedule(req, res) {
    try {
      return res.json(specialistStore.updateSchedule(requireBody(req)));
    } catch (error) {
      return sendError(res, error);
    }
  },
};
