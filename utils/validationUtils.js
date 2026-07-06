/**
 * Input Validation Utilities
 * Comprehensive validation functions for all form fields
 * ✅ NEW: Centralized validation logic
 */

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {object} - { isValid: boolean, error: string }
 */
export const validateEmail = (email) => {
  if (!email || typeof email !== 'string') {
    return { isValid: false, error: 'Email is required' };
  }

  const trimmed = email.trim();
  if (!trimmed) {
    return { isValid: false, error: 'Email is required' };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmed)) {
    return { isValid: false, error: 'Invalid email format' };
  }

  if (trimmed.length > 256) {
    return { isValid: false, error: 'Email too long (max 256 characters)' };
  }

  return { isValid: true, error: '' };
};

export const validateLoginIdentifier = (identifier) => {
  const requiredValidation = validateRequired(identifier, 'Email or Doctor ID', 256);
  if (!requiredValidation.isValid) {
    return requiredValidation;
  }

  const trimmed = identifier.trim();
  if (trimmed.includes('@')) {
    return validateEmail(trimmed);
  }

  const doctorIdRegex = /^[A-Za-z0-9][A-Za-z0-9._-]{2,49}$/;
  if (!doctorIdRegex.test(trimmed)) {
    return {
      isValid: false,
      error: 'Enter a valid email address or doctor ID',
    };
  }

  return { isValid: true, error: '' };
};

/**
 * Validate password strength
 * @param {string} password - Password to validate
 * @returns {object} - { isValid: boolean, error: string }
 */
export const validatePassword = (password) => {
  if (!password) {
    return { isValid: false, error: 'Password is required' };
  }

  if (password.length < 8) {
    return { isValid: false, error: 'Password must be at least 8 characters' };
  }

  if (!/[A-Z]/.test(password)) {
    return { isValid: false, error: 'Password must contain at least one uppercase letter' };
  }

  if (!/[a-z]/.test(password)) {
    return { isValid: false, error: 'Password must contain at least one lowercase letter' };
  }

  if (!/[0-9]/.test(password)) {
    return { isValid: false, error: 'Password must contain at least one number' };
  }

  return { isValid: true, error: '' };
};

/**
 * Validate required field (non-empty string)
 * @param {string} value - Value to validate
 * @param {string} fieldName - Field name for error message
 * @param {number} maxLength - Optional max length
 * @returns {object} - { isValid: boolean, error: string }
 */
export const validateRequired = (value, fieldName = 'Field', maxLength = null) => {
  if (!value || typeof value !== 'string') {
    return { isValid: false, error: `${fieldName} is required` };
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return { isValid: false, error: `${fieldName} is required` };
  }

  if (maxLength && trimmed.length > maxLength) {
    return {
      isValid: false,
      error: `${fieldName} must not exceed ${maxLength} characters`,
    };
  }

  return { isValid: true, error: '' };
};

/**
 * Validate text field with min/max length
 * @param {string} value - Value to validate
 * @param {string} fieldName - Field name
 * @param {number} minLength - Minimum length
 * @param {number} maxLength - Maximum length
 * @returns {object} - { isValid: boolean, error: string }
 */
export const validateTextField = (value, fieldName = 'Field', minLength = 0, maxLength = 1000) => {
  if (!value && minLength > 0) {
    return { isValid: false, error: `${fieldName} is required` };
  }

  const length = value?.length || 0;

  if (length < minLength) {
    return {
      isValid: false,
      error: `${fieldName} must be at least ${minLength} characters`,
    };
  }

  if (length > maxLength) {
    return {
      isValid: false,
      error: `${fieldName} must not exceed ${maxLength} characters`,
    };
  }

  return { isValid: true, error: '' };
};

/**
 * Validate enum value
 * @param {string} value - Value to validate
 * @param {array} allowedValues - Allowed values
 * @param {string} fieldName - Field name
 * @returns {object} - { isValid: boolean, error: string }
 */
export const validateEnum = (value, allowedValues, fieldName = 'Field') => {
  if (!value) {
    return { isValid: false, error: `${fieldName} is required` };
  }

  if (!allowedValues.includes(value)) {
    return {
      isValid: false,
      error: `Invalid ${fieldName}. Must be one of: ${allowedValues.join(', ')}`,
    };
  }

  return { isValid: true, error: '' };
};

/**
 * Validate number (positive, within range)
 * @param {number} value - Value to validate
 * @param {string} fieldName - Field name
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @returns {object} - { isValid: boolean, error: string }
 */
export const validateNumber = (value, fieldName = 'Number', min = 0, max = Infinity) => {
  if (value === null || value === undefined || value === '') {
    return { isValid: false, error: `${fieldName} is required` };
  }

  const num = typeof value === 'string' ? parseFloat(value) : value;

  if (isNaN(num)) {
    return { isValid: false, error: `${fieldName} must be a valid number` };
  }

  if (num < min) {
    return { isValid: false, error: `${fieldName} must be at least ${min}` };
  }

  if (num > max) {
    return { isValid: false, error: `${fieldName} must not exceed ${max}` };
  }

  return { isValid: true, error: '' };
};

/**
 * Validate array (non-empty)
 * @param {array} value - Array to validate
 * @param {string} fieldName - Field name
 * @param {number} minItems - Minimum items required
 * @returns {object} - { isValid: boolean, error: string }
 */
export const validateArray = (value, fieldName = 'Items', minItems = 1) => {
  if (!Array.isArray(value)) {
    return { isValid: false, error: `${fieldName} must be an array` };
  }

  if (value.length < minItems) {
    return {
      isValid: false,
      error: `${fieldName} must have at least ${minItems} item${minItems !== 1 ? 's' : ''}`,
    };
  }

  return { isValid: true, error: '' };
};

/**
 * Validate phone number
 * @param {string} phone - Phone number to validate
 * @returns {object} - { isValid: boolean, error: string }
 */
export const validatePhone = (phone) => {
  if (!phone) {
    return { isValid: false, error: 'Phone number is required' };
  }

  const phoneRegex = /^[\d+\-() ]+$/;
  if (!phoneRegex.test(phone)) {
    return { isValid: false, error: 'Invalid phone number format' };
  }

  const digitsOnly = phone.replace(/\D/g, '');
  if (digitsOnly.length < 7) {
    return { isValid: false, error: 'Phone number too short (minimum 7 digits)' };
  }

  if (digitsOnly.length > 15) {
    return { isValid: false, error: 'Phone number too long (maximum 15 digits)' };
  }

  return { isValid: true, error: '' };
};

/**
 * Sanitize text input (prevent XSS, injection)
 * @param {string} text - Text to sanitize
 * @returns {string} - Sanitized text
 */
export const sanitizeInput = (text) => {
  if (typeof text !== 'string') {
    return '';
  }

  return (
    text
      // Trim whitespace
      .trim()
      // Remove script tags
      .replace(/<script[^>]*>.*?<\/script>/gi, '')
      // Remove on* event handlers
      .replace(/on\w+\s*=/gi, '')
      // Remove potentially dangerous attributes
      .replace(/javascript:/gi, '')
      // Remove null bytes
      .replace(/\0/g, '')
  );
};

/**
 * Validate medication object
 * @param {object} medication - Medication to validate
 * @returns {object} - { isValid: boolean, errors: { field: error } }
 */
export const validateMedication = (medication) => {
  const errors = {};

  const nameValidation = validateRequired(medication.medicationName, 'Medication name', 200);
  if (!nameValidation.isValid) {
    errors.medicationName = nameValidation.error;
  }

  const dosageValidation = validateRequired(medication.dosage, 'Dosage', 100);
  if (!dosageValidation.isValid) {
    errors.dosage = dosageValidation.error;
  }

  const frequencyValidation = validateRequired(medication.frequency, 'Frequency', 100);
  if (!frequencyValidation.isValid) {
    errors.frequency = frequencyValidation.error;
  }

  const durationValidation = validateRequired(medication.duration, 'Duration', 100);
  if (!durationValidation.isValid) {
    errors.duration = durationValidation.error;
  }

  if (medication.instructions) {
    const instructionsValidation = validateTextField(
      medication.instructions,
      'Instructions',
      0,
      500
    );
    if (!instructionsValidation.isValid) {
      errors.instructions = instructionsValidation.error;
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

/**
 * Validate SOAP notes object
 * @param {object} soapNotes - SOAP notes to validate
 * @returns {object} - { isValid: boolean, errors: { field: error } }
 */
export const validateSoapNotes = (soapNotes) => {
  const errors = {};

  // At least one field must be filled
  const hasContent =
    (soapNotes.subjective || '').trim() ||
    (soapNotes.objective || '').trim() ||
    (soapNotes.assessment || '').trim() ||
    (soapNotes.plan || '').trim();

  if (!hasContent) {
    errors.general = 'At least one SOAP field must be filled';
    return { isValid: false, errors };
  }

  // Validate each field (max 3000 chars)
  ['subjective', 'objective', 'assessment', 'plan'].forEach((field) => {
    if (soapNotes[field] && soapNotes[field].length > 3000) {
      errors[field] = `${field} must not exceed 3000 characters`;
    }
  });

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

/**
 * Validate lab request object
 * @param {object} labRequest - Lab request to validate
 * @param {array} validTests - List of valid test names
 * @returns {object} - { isValid: boolean, errors: { field: error } }
 */
export const validateLabRequest = (labRequest, validTests = []) => {
  const errors = {};

  const testValidation = validateRequired(labRequest.testName, 'Test name', 200);
  if (!testValidation.isValid) {
    errors.testName = testValidation.error;
  } else if (validTests.length > 0 && !validTests.includes(labRequest.testName)) {
    errors.testName = 'Invalid test name';
  }

  if (labRequest.urgency) {
    const urgencyValidation = validateEnum(
      labRequest.urgency,
      ['Routine', 'Urgent'],
      'Urgency'
    );
    if (!urgencyValidation.isValid) {
      errors.urgency = urgencyValidation.error;
    }
  }

  if (labRequest.notes) {
    const notesValidation = validateTextField(labRequest.notes, 'Notes', 0, 1000);
    if (!notesValidation.isValid) {
      errors.notes = notesValidation.error;
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

/**
 * Validate referral object
 * @param {object} referral - Referral to validate
 * @returns {object} - { isValid: boolean, errors: { field: error } }
 */
export const validateReferral = (referral) => {
  const errors = {};

  const typeValidation = validateEnum(
    referral.referralType,
    ['specialist', 'therapist', 'hospital', 'diagnostic'],
    'Referral type'
  );
  if (!typeValidation.isValid) {
    errors.referralType = typeValidation.error;
  }

  const deptValidation = validateRequired(referral.department, 'Department', 100);
  if (!deptValidation.isValid) {
    errors.department = deptValidation.error;
  }

  if (referral.urgency) {
    const urgencyValidation = validateEnum(
      referral.urgency,
      ['Normal', 'Urgent', 'Emergency'],
      'Urgency'
    );
    if (!urgencyValidation.isValid) {
      errors.urgency = urgencyValidation.error;
    }
  }

  if (referral.reason) {
    const reasonValidation = validateTextField(referral.reason, 'Reason', 0, 500);
    if (!reasonValidation.isValid) {
      errors.reason = reasonValidation.error;
    }
  }

  if (referral.notes) {
    const notesValidation = validateTextField(referral.notes, 'Notes', 0, 1500);
    if (!notesValidation.isValid) {
      errors.notes = notesValidation.error;
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

/**
 * Format validation errors for display
 * @param {object} errors - Validation errors object
 * @returns {string} - Formatted error message
 */
export const formatValidationErrors = (errors) => {
  if (typeof errors === 'string') {
    return errors;
  }

  if (typeof errors !== 'object' || Object.keys(errors).length === 0) {
    return 'Please fix the errors above';
  }

  // Get first error
  const firstError = Object.values(errors)[0];
  return firstError || 'Validation failed';
};
