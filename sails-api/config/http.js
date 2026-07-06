const { schemas, validateRequest } = require('../api/middleware/validation');
const { verifyToken } = require('../api/middleware/auth');

const routeValidators = [
  ['POST', /^\/api\/auth\/login\/?$/, schemas.login],
  ['PATCH', /^\/api\/doctor\/profile\/?$/, schemas.updateDoctor],
  ['PATCH', /^\/api\/patients\/[^/]+\/?$/, schemas.updatePatient],
  ['PATCH', /^\/api\/patients\/[^/]+\/status\/?$/, schemas.updatePatientStatus],
  ['PATCH', /^\/api\/patients\/[^/]+\/soap\/?$/, schemas.updateSoap],
  ['POST', /^\/api\/patients\/[^/]+\/prescriptions\/?$/, schemas.addPrescription],
  ['PATCH', /^\/api\/patients\/[^/]+\/prescriptions\/[^/]+\/?$/, schemas.updatePrescription],
  ['POST', /^\/api\/patients\/[^/]+\/lab-requests\/?$/, schemas.addLabRequest],
  ['PATCH', /^\/api\/patients\/[^/]+\/medical-certificate\/?$/, schemas.updateCertificate],
  ['POST', /^\/api\/patients\/[^/]+\/messages\/?$/, schemas.addMessage],
  ['POST', /^\/api\/patients\/[^/]+\/referrals\/?$/, schemas.addReferral],
  ['PATCH', /^\/api\/billing\/[^/]+\/?$/, schemas.updateBilling],
  ['POST', /^\/api\/billing\/[^/]+\/actions\/?$/, schemas.billingAction],
  ['POST', /^\/api\/specialist\/auth\/login\/?$/, schemas.login],
  ['POST', /^\/api\/specialist\/referrals\/[^/]+\/reject\/?$/, schemas.specialistRejectReferral],
  ['PATCH', /^\/api\/specialist\/referrals\/[^/]+\/notes\/?$/, schemas.specialistUpdateConsultationNotes],
  ['PATCH', /^\/api\/specialist\/referrals\/[^/]+\/results\/?$/, schemas.specialistUpdateConsultationResults],
  ['PATCH', /^\/api\/specialist\/referrals\/[^/]+\/status\/?$/, schemas.specialistUpdateConsultationStatus],
  ['PATCH', /^\/api\/specialist\/schedule\/?$/, schemas.specialistUpdateSchedule],
  ['PATCH', /^\/api\/specialist\/profile\/?$/, schemas.updateDoctor],
  ['PATCH', /^\/api\/appointments\/[^/]+\/status\/?$/, schemas.updateSpecialistAppointmentStatus],
].map(([method, pattern, schema]) => ({
  method,
  pattern,
  handler: validateRequest(schema),
}));

function validateApiRequest(req, res, next) {
  const validator = routeValidators.find((item) => {
    return req.method === item.method && item.pattern.test(req.path || req.url || '');
  });

  if (!validator) {
    return next();
  }

  return validator.handler(req, res, next);
}

function requireSpecialistAuth(req, res, next) {
  const path = req.path || req.url || '';
  const isSpecialistRoute =
    /^\/api\/specialist(\/|$)/.test(path) || /^\/api\/appointments(\/|$)/.test(path);
  const isPublicSpecialistRoute =
    /^\/api\/specialist\/health\/?$/.test(path) ||
    /^\/api\/specialist\/auth\/login\/?$/.test(path);

  if (!isSpecialistRoute || isPublicSpecialistRoute) {
    return next();
  }

  const authHeader = req.get('authorization');
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) {
    return res.unauthorized({
      error: 'Authentication required',
      code: 'MISSING_TOKEN',
    });
  }

  const verification = verifyToken(token);
  if (!verification.valid) {
    return res.unauthorized({
      error: verification.error || 'Invalid or expired token',
      code: verification.code || 'INVALID_TOKEN',
    });
  }

  const userRole = verification.decoded && verification.decoded.role;
  if (!['Specialist', 'admin'].includes(userRole)) {
    return res.forbidden({
      error: 'Insufficient permissions',
      code: 'INSUFFICIENT_PERMISSIONS',
    });
  }

  req.user = verification.decoded;
  return next();
}

module.exports.http = {
  middleware: {
    order: [
      'cookieParser',
      'session',
      'bodyParser',
      'validateApiRequest',
      'requireSpecialistAuth',
      'compress',
      'poweredBy',
      'router',
      'www',
      'favicon',
    ],

    validateApiRequest,
    requireSpecialistAuth,
  },
};
