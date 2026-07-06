/**
 * Password Utility
 * Handles secure password hashing and verification
 * ✅ NEW: Comprehensive password security implementation
 * REQUIRES: npm install bcrypt
 */

const { Logger } = require('./logger');
const logger = new Logger('PasswordUtil');

const MIN_PASSWORD_LENGTH = 8;
const BCRYPT_ROUNDS = 10; // Security vs performance tradeoff

/**
 * Hash a password securely using bcrypt
 * @param {string} password - Plain text password
 * @returns {Promise<string>} - Hashed password
 * @throws {Error} - If password invalid or hashing fails
 */
async function hashPassword(password) {
  try {
    // Validate password
    validatePassword(password);

    const bcrypt = require('bcrypt');

    // Generate salt and hash
    const salt = await bcrypt.genSalt(BCRYPT_ROUNDS);
    const hashedPassword = await bcrypt.hash(password, salt);

    logger.info('Password hashed successfully', {
      rounds: BCRYPT_ROUNDS
    });

    return hashedPassword;
  } catch (err) {
    logger.error('Password hashing error', {
      error: err.message,
      stack: err.stack
    });
    throw new Error('Password hashing failed');
  }
}

/**
 * Verify a password against its hash
 * @param {string} password - Plain text password to verify
 * @param {string} hash - Previously hashed password
 * @returns {Promise<boolean>} - True if password matches, false otherwise
 */
async function verifyPassword(password, hash) {
  try {
    if (!password || !hash) {
      logger.warn('Password verification missing parameters');
      return false;
    }

    const bcrypt = require('bcrypt');
    const isMatch = await bcrypt.compare(password, hash);

    if (!isMatch) {
      logger.warn('Password verification failed - hash mismatch');
    }

    return isMatch;
  } catch (err) {
    logger.error('Password verification error', {
      error: err.message
    });
    return false;
  }
}

/**
 * Validate password strength
 * @param {string} password - Password to validate
 * @throws {Error} - If password doesn't meet requirements
 */
function validatePassword(password) {
  if (!password || typeof password !== 'string') {
    throw new Error('Password must be a non-empty string');
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
  }

  // Check for at least one uppercase letter
  if (!/[A-Z]/.test(password)) {
    throw new Error('Password must contain at least one uppercase letter');
  }

  // Check for at least one lowercase letter
  if (!/[a-z]/.test(password)) {
    throw new Error('Password must contain at least one lowercase letter');
  }

  // Check for at least one number
  if (!/[0-9]/.test(password)) {
    throw new Error('Password must contain at least one number');
  }

  // Check for at least one special character
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    throw new Error('Password must contain at least one special character');
  }
}

/**
 * Get password validation requirements (for UI display)
 * @returns {Object} - Password requirements info
 */
function getPasswordRequirements() {
  return {
    minLength: MIN_PASSWORD_LENGTH,
    requirements: [
      'At least 8 characters',
      'At least one uppercase letter (A-Z)',
      'At least one lowercase letter (a-z)',
      'At least one number (0-9)',
      'At least one special character (!@#$%^&*...)'
    ]
  };
}

module.exports = {
  hashPassword,
  verifyPassword,
  validatePassword,
  getPasswordRequirements,
  MIN_PASSWORD_LENGTH,
  BCRYPT_ROUNDS
};
