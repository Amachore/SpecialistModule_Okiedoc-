const store = require('../services/store');
const { sanitizeInput, schemas } = require('../middleware/validation');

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

function validatePayload(schema, payload) {
  const { error, value } = schema.validate(payload, {
    abortEarly: false,
    stripUnknown: true,
    convert: true,
  });

  if (error) {
    const validationError = new Error(error.details.map((item) => item.message).join('; '));
    validationError.statusCode = 400;
    throw validationError;
  }

  return value;
}

function sanitizeCompletionNotes(payload) {
  return {
    specialistClinicalFindings: sanitizeInput(payload.specialistClinicalFindings),
    specializedDiagnosis: sanitizeInput(payload.specializedDiagnosis),
    recommendationsToReferrer: sanitizeInput(payload.recommendationsToReferrer),
  };
}

module.exports = {
  createAppointment(req, res) {
    try {
      const payload = validatePayload(schemas.createSpecialistAppointment, requireBody(req));
      const created = store.createAppointment(payload);
      return res.status(201).json(created);
    } catch (error) {
      return sendError(res, error);
    }
  },

  listAppointments(req, res) {
    return res.json(store.listAppointments());
  },

  getAppointment(req, res) {
    try {
      return res.json(store.getAppointment(req.params.id));
    } catch (error) {
      return sendError(res, error);
    }
  },

  updateAppointmentStatus(req, res) {
    try {
      const payload = validatePayload(schemas.updateSpecialistAppointmentStatus, requireBody(req));
      const nextStatus = payload.status;
      let completionNotes;

      if (nextStatus === 'Completed') {
        completionNotes = sanitizeCompletionNotes(payload);
      }

      return res.json(store.updateAppointmentStatus(req.params.id, nextStatus, completionNotes));
    } catch (error) {
      return sendError(res, error);
    }
  },
};
