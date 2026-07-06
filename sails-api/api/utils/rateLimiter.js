/**
 * Rate Limiting Utility
 * Prevents brute force attacks and DDoS
 * ✅ NEW: Advanced rate limiting with IP-based tracking
 */

const { Logger } = require('./logger');
const logger = new Logger('RateLimit');

// In-memory store for request tracking (use Redis in production)
const requestStore = {};

/**
 * Clean up old requests from store
 * Removes entries older than the window
 */
function cleanupStore(windowMs) {
  const now = Date.now();
  for (const ip in requestStore) {
    requestStore[ip] = requestStore[ip].filter(time => now - time < windowMs);
    if (requestStore[ip].length === 0) {
      delete requestStore[ip];
    }
  }
}

/**
 * Create rate limiting middleware
 * @param {Object} options - Configuration
 * @param {number} options.windowMs - Time window in milliseconds
 * @param {number} options.maxRequests - Max requests per window
 * @param {Array<string>} options.skipUrls - URLs to skip rate limiting
 * @param {Array<string>} options.skipIps - IPs to skip rate limiting (for testing)
 * @returns {Function} - Express middleware
 */
function createRateLimiter(options = {}) {
  const {
    windowMs = 900000, // 15 minutes
    maxRequests = 100,
    skipUrls = ['/health', '/metrics'],
    skipIps = []
  } = options;

  // Cleanup every 5 minutes
  setInterval(() => {
    cleanupStore(windowMs);
  }, 5 * 60 * 1000);

  return (req, res, next) => {
    // Check if URL should be skipped
    if (skipUrls.includes(req.path)) {
      return next();
    }

    // Check if IP should be skipped (for testing)
    const clientIp = getClientIp(req);
    if (skipIps.includes(clientIp)) {
      return next();
    }

    const now = Date.now();

    // Initialize or update request tracking for this IP
    if (!requestStore[clientIp]) {
      requestStore[clientIp] = [];
    }

    // Remove requests outside the window
    requestStore[clientIp] = requestStore[clientIp].filter(
      time => now - time < windowMs
    );

    // Check if limit exceeded
    if (requestStore[clientIp].length >= maxRequests) {
      logger.warn('[RATE_LIMIT] Rate limit exceeded', {
        ip: clientIp,
        requests: requestStore[clientIp].length,
        max: maxRequests,
        path: req.path,
        method: req.method
      });

      // Log security event
      const auditLogger = require('./auditLogger');
      auditLogger.logSecurityEvent({
        event: 'rate_limit_exceeded',
        ip: clientIp,
        details: {
          path: req.path,
          method: req.method,
          requests: requestStore[clientIp].length
        },
        severity: 'high'
      });

      return res.status(429).json({
        error: 'Too many requests',
        code: 'RATE_LIMIT_EXCEEDED',
        retryAfter: Math.ceil((windowMs - (now - requestStore[clientIp][0])) / 1000)
      });
    }

    // Record this request
    requestStore[clientIp].push(now);

    // Add headers
    res.setHeader('X-RateLimit-Limit', maxRequests);
    res.setHeader('X-RateLimit-Remaining', Math.max(0, maxRequests - requestStore[clientIp].length));
    res.setHeader('X-RateLimit-Reset', new Date(now + windowMs).toISOString());

    next();
  };
}

/**
 * Create stricter rate limiter for auth endpoints
 * Prevents brute force login attacks
 * @returns {Function} - Express middleware
 */
function createAuthRateLimiter() {
  const { windowMs = 15 * 60 * 1000, maxRequests = 5 } = {
    windowMs: parseInt(process.env.AUTH_RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000),
    maxRequests: parseInt(process.env.AUTH_RATE_LIMIT_MAX || 5)
  };

  return createRateLimiter({
    windowMs,
    maxRequests,
    skipUrls: []
  });
}

/**
 * Create strict rate limiter for sensitive endpoints
 * @returns {Function} - Express middleware
 */
function createSensitiveRateLimiter() {
  const { windowMs = 60 * 60 * 1000, maxRequests = 10 } = {
    windowMs: parseInt(process.env.SENSITIVE_RATE_LIMIT_WINDOW_MS || 60 * 60 * 1000),
    maxRequests: parseInt(process.env.SENSITIVE_RATE_LIMIT_MAX || 10)
  };

  return createRateLimiter({
    windowMs,
    maxRequests,
    skipUrls: []
  });
}

/**
 * Extract client IP from request
 * Handles X-Forwarded-For header (for proxies/load balancers)
 * @param {Object} req - Express request
 * @returns {string} - Client IP address
 */
function getClientIp(req) {
  // Check for proxy headers first
  const xForwardedFor = req.get('x-forwarded-for');
  if (xForwardedFor) {
    // x-forwarded-for can contain multiple IPs, use the first one
    return xForwardedFor.split(',')[0].trim();
  }

  return req.ip || req.socket?.remoteAddress || '0.0.0.0';
}

/**
 * Get rate limit status for an IP (for monitoring)
 * @param {string} ip - IP address
 * @returns {Object} - Rate limit status
 */
function getStatus(ip) {
  const requests = requestStore[ip] || [];
  return {
    ip,
    requestsInCurrentWindow: requests.length,
    firstRequestTime: requests.length > 0 ? new Date(requests[0]) : null,
    lastRequestTime: requests.length > 0 ? new Date(requests[requests.length - 1]) : null
  };
}

/**
 * Reset rate limit for an IP (for admin purposes)
 * @param {string} ip - IP address
 */
function reset(ip) {
  delete requestStore[ip];
  logger.info('[RATE_LIMIT] Rate limit reset for IP', { ip });
}

/**
 * Reset all rate limits
 */
function resetAll() {
  for (const ip in requestStore) {
    delete requestStore[ip];
  }
  logger.info('[RATE_LIMIT] All rate limits reset');
}

module.exports = {
  createRateLimiter,
  createAuthRateLimiter,
  createSensitiveRateLimiter,
  getClientIp,
  getStatus,
  reset,
  resetAll
};
