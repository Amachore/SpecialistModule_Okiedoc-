module.exports.security = {
  cors: {
    allRoutes: true,
    // Parse allowed origins from environment variable
    allowOrigins: (process.env.API_ALLOWED_ORIGINS || 'http://localhost:3000,http://localhost:19000,http://localhost:19006').split(','),
    allowCredentials: true,
    allowRequestMethods: 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    allowRequestHeaders: 'content-type, authorization',
  },

  // Security headers - HTTPS enforcement & protection
  securityHeaders: {
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',  // Force HTTPS for 1 year
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Content-Security-Policy': "default-src 'self'; script-src 'self'",
    'X-Permitted-Cross-Domain-Policies': 'none',
  },

  // ✅ HTTPS Enforcement (NEW)
  https: {
    enabled: process.env.FORCE_HTTPS === 'true' || process.env.NODE_ENV === 'production',
    // In production, use real SSL certificates (e.g., Let's Encrypt)
    // For development, use self-signed certificates
    certPath: process.env.SSL_CERT_PATH || null,
    keyPath: process.env.SSL_KEY_PATH || null,
  },

  // ✅ Cookie Security (NEW)
  cookies: {
    secure: process.env.NODE_ENV === 'production', // Only send over HTTPS in production
    httpOnly: true, // Prevent JavaScript access
    sameSite: 'Strict', // CSRF protection
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
  },

  // Rate limiting - ENHANCED with stricter limits
  rateLimit: {
    enabled: process.env.RATE_LIMIT_ENABLED !== 'false',
    
    // Global rate limit
    global: {
      windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000),  // 15 minutes
      maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || 100),
    },

    // Auth endpoints (stricter)
    auth: {
      windowMs: parseInt(process.env.AUTH_RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000),  // 15 minutes
      maxRequests: parseInt(process.env.AUTH_RATE_LIMIT_MAX || 5),  // Only 5 attempts
    },

    // API endpoints (moderate)
    api: {
      windowMs: parseInt(process.env.API_RATE_LIMIT_WINDOW_MS || 5 * 60 * 1000),  // 5 minutes
      maxRequests: parseInt(process.env.API_RATE_LIMIT_MAX || 30),
    },

    // Sensitive endpoints (very strict)
    sensitive: {
      windowMs: parseInt(process.env.SENSITIVE_RATE_LIMIT_WINDOW_MS || 60 * 60 * 1000),  // 1 hour
      maxRequests: parseInt(process.env.SENSITIVE_RATE_LIMIT_MAX || 10),
    },
  },

  // JWT Configuration
  jwt: {
    secret: process.env.JWT_SECRET || 'OkieDocMidtermSecret2026',
    issuer: process.env.JWT_ISSUER || 'okiedoc-dashboard',
    audience: process.env.JWT_AUDIENCE || 'okiedoc-app',
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',  // 15 minutes
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',  // 7 days
  },

  // Password Policy
  password: {
    minLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecial: true,
    maxLoginAttempts: 5,
    lockoutDuration: 15 * 60 * 1000,  // 15 minutes
  },

  // Encryption
  encryption: {
    algorithm: process.env.ENCRYPTION_ALGORITHM || 'aes-256-gcm',
    enableAtRest: true,
    enableInTransit: process.env.NODE_ENV === 'production',
  },

  // Audit & Logging
  audit: {
    enabled: true,
    logDirectory: './logs/audit',
    retentionDays: 2555,  // 7 years for HIPAA compliance
    trackPatientAccess: true,
    trackAuthEvents: true,
    trackSecurityEvents: true,
  },
};
