/**
 * Logger Utility
 * Provides structured logging for the application
 */

const fs = require('fs');
const path = require('path');

// Ensure logs directory exists
const logsDir = path.join(__dirname, '../../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

const LOG_LEVEL = {
  ERROR: 'ERROR',
  WARN: 'WARN',
  INFO: 'INFO',
  DEBUG: 'DEBUG',
};

const LOG_LEVELS = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3,
};

class Logger {
  constructor(module) {
    this.module = module;
    this.currentLogLevel = process.env.LOG_LEVEL || 'info';
  }

  /**
   * Format log message with timestamp and metadata
   */
  formatMessage(level, message, data = {}) {
    return JSON.stringify({
      timestamp: new Date().toISOString(),
      level,
      module: this.module,
      message,
      ...data,
    });
  }

  /**
   * Write log to file and console
   */
  write(level, message, data = {}) {
    if (LOG_LEVELS[level] > LOG_LEVELS[this.currentLogLevel]) {
      return;
    }

    const formatted = this.formatMessage(level.toUpperCase(), message, data);

    // Write to console
    if (process.env.NODE_ENV !== 'test') {
      const consoleMethod = level === 'error' ? 'error' : level === 'warn' ? 'warn' : 'log';
      console[consoleMethod](`[${level.toUpperCase()}] ${this.module}:`, formatted);
    }

    // Write to file
    const logFile = path.join(logsDir, `${level}.log`);
    try {
      fs.appendFileSync(logFile, formatted + '\n');
    } catch (err) {
      console.error('Failed to write to log file:', err.message);
    }
  }

  /**
   * Log error
   */
  error(message, data = {}) {
    this.write('error', message, {
      ...data,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Log warning
   */
  warn(message, data = {}) {
    this.write('warn', message, data);
  }

  /**
   * Log info
   */
  info(message, data = {}) {
    this.write('info', message, data);
  }

  /**
   * Log debug
   */
  debug(message, data = {}) {
    this.write('debug', message, data);
  }

  /**
   * Log API request
   */
  logRequest(req, res, duration) {
    const logData = {
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
      userAgent: req.get('user-agent'),
    };

    if (res.statusCode >= 400) {
      this.warn(`API Request Failed: ${req.method} ${req.url}`, logData);
    } else {
      this.debug(`API Request: ${req.method} ${req.url}`, logData);
    }
  }

  /**
   * Log authentication event
   */
  logAuth(event, data = {}) {
    this.info(`Auth Event: ${event}`, {
      timestamp: new Date().toISOString(),
      ...data,
    });
  }

  /**
   * Log security event
   */
  logSecurityEvent(event, severity = 'WARN', data = {}) {
    this.warn(`[SECURITY] ${event}`, {
      severity,
      timestamp: new Date().toISOString(),
      ...data,
    });
  }
}

/**
 * Request logging middleware
 */
function requestLoggerMiddleware(req, res, next) {
  const logger = new Logger('API');
  const start = Date.now();

  // Capture original send method
  const originalSend = res.send;

  res.send = function (data) {
    const duration = Date.now() - start;
    logger.logRequest(req, res, duration);
    return originalSend.call(this, data);
  };

  next();
}

module.exports = {
  Logger,
  requestLoggerMiddleware,
  LOG_LEVEL,
};
