/**
 * Audit Logger
 * Tracks all patient data access for HIPAA compliance
 * ✅ NEW: Comprehensive audit trail implementation
 */

const fs = require('fs');
const path = require('path');
const { Logger } = require('./logger');

const logger = new Logger('AuditLog');

// Audit log directory
const AUDIT_LOG_DIR = path.join(__dirname, '../../logs/audit');

// Ensure audit log directory exists
try {
  if (!fs.existsSync(AUDIT_LOG_DIR)) {
    fs.mkdirSync(AUDIT_LOG_DIR, { recursive: true });
  }
} catch (err) {
  logger.error('Failed to create audit log directory', { error: err.message });
}

/**
 * Log patient data access (HIPAA requirement)
 * @param {Object} params - Audit parameters
 * @param {string} params.action - Type of action (read/write/delete)
 * @param {number} params.patientId - Patient ID accessed
 * @param {number} params.userId - Doctor/User ID performing action
 * @param {string} params.userRole - Role of user
 * @param {string} params.dataType - Type of data accessed (demographics/medical/etc)
 * @param {string} params.ip - IP address of request
 * @param {string} params.result - Success/Failure
 * @param {string} [params.reason] - Reason for access
 * @param {Object} [params.changedFields] - Fields that were modified
 */
function logPatientAccess(params) {
  try {
    const {
      action,
      patientId,
      userId,
      userRole,
      dataType,
      ip,
      result,
      reason,
      changedFields
    } = params;

    // Validate required fields
    if (!action || !patientId || !userId || !ip) {
      logger.warn('Audit log missing required parameters', {
        hasAction: !!action,
        hasPatientId: !!patientId,
        hasUserId: !!userId,
        hasIp: !!ip
      });
      return;
    }

    const timestamp = new Date();
    
    // Create audit record
    const auditRecord = {
      timestamp: timestamp.toISOString(),
      timestampUnix: Math.floor(timestamp.getTime() / 1000),
      action, // read, write, delete, etc
      patientId,
      userId,
      userRole,
      dataType: dataType || 'unknown',
      ip,
      result: result || 'success', // success, failure, denied
      reason: reason || 'routine_access',
      changedFields: changedFields || null,
      hostname: require('os').hostname()
    };

    // Write to audit log file (daily rotation)
    const dateString = timestamp.toISOString().split('T')[0]; // YYYY-MM-DD
    const auditFilePath = path.join(AUDIT_LOG_DIR, `audit-${dateString}.log`);

    // Append as JSON line (JSONL format for easy parsing)
    fs.appendFileSync(
      auditFilePath,
      JSON.stringify(auditRecord) + '\n',
      { encoding: 'utf8' }
    );

    // Also log as structured log entry
    logger.info('[AUDIT] Patient data access', {
      action,
      patientId,
      userId,
      userRole,
      dataType,
      result
    });

  } catch (err) {
    logger.error('Audit log error', {
      error: err.message,
      stack: err.stack
    });
  }
}

/**
 * Log authentication events
 * @param {Object} params - Auth event parameters
 * @param {string} params.event - Event type (login_success, login_failure, token_refresh, etc)
 * @param {number} params.userId - User ID
 * @param {string} params.email - User email
 * @param {string} params.ip - IP address
 * @param {string} [params.reason] - Reason for failure if applicable
 */
function logAuthEvent(params) {
  try {
    const { event, userId, email, ip, reason } = params;

    if (!event || !ip) {
      logger.warn('Auth audit log missing required parameters');
      return;
    }

    const timestamp = new Date();

    const authRecord = {
      timestamp: timestamp.toISOString(),
      event,
      userId: userId || null,
      email: email || null,
      ip,
      reason: reason || null,
      hostname: require('os').hostname()
    };

    // Write to auth log file
    const dateString = timestamp.toISOString().split('T')[0];
    const authFilePath = path.join(AUDIT_LOG_DIR, `auth-${dateString}.log`);

    fs.appendFileSync(
      authFilePath,
      JSON.stringify(authRecord) + '\n',
      { encoding: 'utf8' }
    );

    logger.info('[AUDIT] Authentication event', {
      event,
      userId,
      email
    });

  } catch (err) {
    logger.error('Auth audit log error', {
      error: err.message
    });
  }
}

/**
 * Log security events (suspicious activity)
 * @param {Object} params - Security event parameters
 * @param {string} params.event - Event type (rate_limit_exceeded, invalid_token, etc)
 * @param {number} [params.userId] - User ID if applicable
 * @param {string} params.ip - IP address
 * @param {string} [params.details] - Additional details
 * @param {string} [params.severity] - Severity level (low/medium/high/critical)
 */
function logSecurityEvent(params) {
  try {
    const { event, userId, ip, details, severity } = params;

    if (!event || !ip) {
      logger.warn('Security audit log missing required parameters');
      return;
    }

    const timestamp = new Date();

    const securityRecord = {
      timestamp: timestamp.toISOString(),
      event,
      userId: userId || null,
      ip,
      details: details || null,
      severity: severity || 'medium',
      hostname: require('os').hostname()
    };

    // Write to security log file
    const dateString = timestamp.toISOString().split('T')[0];
    const securityFilePath = path.join(AUDIT_LOG_DIR, `security-${dateString}.log`);

    fs.appendFileSync(
      securityFilePath,
      JSON.stringify(securityRecord) + '\n',
      { encoding: 'utf8' }
    );

    // Log errors as warnings in main log
    logger.warn('[AUDIT] Security event', {
      event,
      userId,
      ip,
      severity
    });

  } catch (err) {
    logger.error('Security audit log error', {
      error: err.message
    });
  }
}

/**
 * Read audit logs for a specific patient (HIPAA requirement)
 * @param {number} patientId - Patient ID
 * @param {number} [days] - Number of days to look back (default 30)
 * @returns {Array} - Audit records for patient
 */
function getPatientAuditTrail(patientId, days = 30) {
  try {
    const records = [];
    const now = new Date();

    // Read all audit files from past N days
    for (let i = 0; i < days; i++) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateString = date.toISOString().split('T')[0];
      const filePath = path.join(AUDIT_LOG_DIR, `audit-${dateString}.log`);

      if (fs.existsSync(filePath)) {
        const content = fs.readFileSync(filePath, 'utf8');
        const lines = content.split('\n').filter(line => line.trim());

        for (const line of lines) {
          try {
            const record = JSON.parse(line);
            if (record.patientId === Number(patientId)) {
              records.push(record);
            }
          } catch (parseErr) {
            // Skip malformed lines
          }
        }
      }
    }

    return records.sort((a, b) => {
      return new Date(b.timestamp) - new Date(a.timestamp);
    });
  } catch (err) {
    logger.error('Error reading audit trail', {
      patientId,
      error: err.message
    });
    return [];
  }
}

module.exports = {
  logPatientAccess,
  logAuthEvent,
  logSecurityEvent,
  getPatientAuditTrail
};
