/**
 * Authentication & Authorization Middleware
 * Validates JWT tokens and checks user permissions
 */

const { Logger } = require('../utils/logger');
const logger = new Logger('Auth');
const JWT_SECRET = process.env.JWT_SECRET || 'OkieDocMidtermSecret2026';

/**
 * Verify JWT token with proper security
 * ✅ FIXED: Now implements real JWT verification
 * REQUIRES: npm install jsonwebtoken
 */
function verifyToken(token) {
  try {
    // Import jsonwebtoken
    const jwt = require('jsonwebtoken');

    // Get JWT secret from environment
    // Verify token with strict options
    const decoded = jwt.verify(token, JWT_SECRET, {
      algorithms: ['HS256'], // Only allow HS256
      issuer: process.env.JWT_ISSUER || 'okiedoc-dashboard',
      audience: process.env.JWT_AUDIENCE || 'okiedoc-app'
    });

    // Verify required claims
    if (!decoded.userId || !decoded.role) {
      logger.warn('Token missing required claims', { userId: decoded.userId });
      return {
        valid: false,
        error: 'Invalid token claims'
      };
    }

    logger.info('JWT verified successfully', {
      userId: decoded.userId,
      role: decoded.role
    });

    return {
      valid: true,
      decoded: {
        userId: decoded.userId,
        email: decoded.email,
        role: decoded.role,
        doctorId: decoded.doctorId,
        issuedAt: new Date(decoded.iat * 1000),
        expiresAt: new Date(decoded.exp * 1000)
      }
    };
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      logger.warn('Token expired', { expiresAt: err.expiredAt });
      return {
        valid: false,
        error: 'Token expired',
        code: 'TOKEN_EXPIRED',
        expiresAt: err.expiredAt
      };
    }
    if (err.name === 'JsonWebTokenError') {
      logger.warn('Invalid JWT token', { reason: err.message });
      return {
        valid: false,
        error: 'Invalid token',
        code: 'INVALID_TOKEN'
      };
    }
    logger.error('Token verification error', {
      error: err.message,
      stack: err.stack
    });
    return {
      valid: false,
      error: 'Token verification failed'
    };
  }
}

/**
 * Authentication middleware - validates JWT token
 * USAGE: app.use('/api/protected', authenticateToken);
 */
function authenticateToken(req, res, next) {
  try {
    // Extract token from Authorization header
    const authHeader = req.get('authorization');
    const token = authHeader?.split(' ')[1];

    if (!token) {
      logger.logSecurityEvent('Missing authentication token', 'WARN', {
        url: req.url,
        ip: req.ip,
      });
      return res.unauthorized({
        error: 'Authentication required',
        code: 'MISSING_TOKEN',
      });
    }

    // Verify token
    const { valid, decoded, error } = verifyToken(token);

    if (!valid) {
      logger.logSecurityEvent('Invalid token', 'WARN', {
        url: req.url,
        ip: req.ip,
        error,
      });
      return res.unauthorized({
        error: 'Invalid or expired token',
        code: 'INVALID_TOKEN',
      });
    }

    // Attach user to request
    req.user = decoded;
    logger.logAuth('Token verified', {
      userId: decoded.userId,
      role: decoded.role,
    });

    next();
  } catch (err) {
    logger.error('Authentication middleware error', {
      error: err.message,
      stack: err.stack,
    });
    return res.serverError({
      error: 'Authentication failed',
    });
  }
}

/**
 * Authorization middleware - checks user role
 * USAGE: app.use('/api/admin', authorizeRole('admin'));
 */
function authorizeRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.unauthorized({
        error: 'User not authenticated',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      logger.logSecurityEvent('Unauthorized access attempt', 'WARN', {
        userId: req.user.userId,
        requiredRole: allowedRoles,
        userRole: req.user.role,
        url: req.url,
      });
      return res.forbidden({
        error: 'Insufficient permissions',
        code: 'INSUFFICIENT_PERMISSIONS',
        requiredRoles: allowedRoles,
      });
    }

    next();
  };
}

/**
 * Require specific resource ownership
 * Prevents users from accessing other users' resources
 */
function requireResourceOwner(resourceIdParam = 'id', userIdField = 'userId') {
  return (req, res, next) => {
    if (!req.user) {
      return res.unauthorized({
        error: 'User not authenticated',
      });
    }

    const resourceId = req.params[resourceIdParam];
    const userId = req.user[userIdField];

    if (resourceId !== userId && req.user.role !== 'admin') {
      logger.logSecurityEvent('Unauthorized resource access', 'WARN', {
        userId: req.user.userId,
        attemptedResourceId: resourceId,
        url: req.url,
      });
      return res.forbidden({
        error: 'You do not have permission to access this resource',
        code: 'RESOURCE_ACCESS_DENIED',
      });
    }

    next();
  };
}

/**
 * Rate limiting middleware
 * Prevents brute force attacks
 */
function rateLimitMiddleware(windowMs = 900000, maxRequests = 100) {
  const requests = {};

  return (req, res, next) => {
    const ip = req.ip;
    const now = Date.now();

    if (!requests[ip]) {
      requests[ip] = [];
    }

    // Remove old requests outside the window
    requests[ip] = requests[ip].filter(time => now - time < windowMs);

    // Check if limit exceeded
    if (requests[ip].length >= maxRequests) {
      logger.logSecurityEvent('Rate limit exceeded', 'WARN', {
        ip,
        url: req.url,
        requestCount: requests[ip].length,
      });
      return res.status(429).json({
        error: 'Too many requests',
        code: 'RATE_LIMIT_EXCEEDED',
        retryAfter: Math.ceil(windowMs / 1000),
      });
    }

    // Add current request
    requests[ip].push(now);
    next();
  };
}

/**
 * Request timeout middleware
 * Prevents hanging connections
 */
function requestTimeoutMiddleware(timeoutMs = 30000) {
  return (req, res, next) => {
    req.setTimeout(timeoutMs);
    
    req.on('timeout', () => {
      logger.warn('Request timeout', {
        method: req.method,
        url: req.url,
        timeoutMs,
      });
      res.status(408).json({
        error: 'Request timeout',
        code: 'REQUEST_TIMEOUT',
      });
    });

    next();
  };
}

/**
 * Security headers middleware
 * Adds security headers to all responses
 */
function securityHeadersMiddleware(req, res, next) {
  // HSTS - Force HTTPS
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');

  // Prevent MIME type sniffing
  res.setHeader('X-Content-Type-Options', 'nosniff');

  // Prevent clickjacking
  res.setHeader('X-Frame-Options', 'DENY');

  // XSS protection
  res.setHeader('X-XSS-Protection', '1; mode=block');

  // Referrer policy
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  // Content Security Policy
  res.setHeader('Content-Security-Policy', "default-src 'self'");

  next();
}

module.exports = {
  authenticateToken,
  authorizeRole,
  requireResourceOwner,
  rateLimitMiddleware,
  requestTimeoutMiddleware,
  securityHeadersMiddleware,
  verifyToken,
};
