import Constants from 'expo-constants';
import { NativeModules } from 'react-native';
import { clearAuthToken, getAuthToken } from './authStorage';

// Configuration
const REQUEST_TIMEOUT = parseInt(process.env.EXPO_PUBLIC_API_TIMEOUT || '30000');
const PRODUCTION_API_URL = process.env.EXPO_PUBLIC_API_BASE_URL || null;

// Error class for API errors
export class ApiError extends Error {
  constructor(message, statusCode = null, data = null) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.data = data;
  }
}

function getHostFromAddress(address) {
  if (!address) {
    return null;
  }

  const value = String(address);
  const hostMatch = value.match(/^[a-z][a-z\d+\-.]*:\/\/([^:/?#]+)/i);

  if (hostMatch?.[1]) {
    return hostMatch[1];
  }

  return value.split(':')[0] || null;
}

function getDetectedHost() {
  const expoGoDebuggerHost =
    Constants.expoGoConfig?.debuggerHost ||
    Constants.expoGoConfig?.hostUri ||
    Constants.manifest?.debuggerHost ||
    Constants.manifest2?.extra?.expoClient?.hostUri ||
    Constants.manifest2?.extra?.expoGo?.debuggerHost;

  return (
    getHostFromAddress(expoGoDebuggerHost) ||
    getHostFromAddress(Constants.expoConfig?.hostUri) ||
    getHostFromAddress(Constants.platform?.hostUri) ||
    getHostFromAddress(Constants.linkingUri) ||
    getHostFromAddress(NativeModules?.SourceCode?.scriptURL)
  );
}

function isLocalhostUrl(url) {
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(url || '');
}

function getDetectedApiBaseUrl() {
  const detectedHost = getDetectedHost();

  // If a host was detected and it's not localhost, use it
  if (detectedHost && detectedHost !== 'localhost' && detectedHost !== '127.0.0.1') {
    return `http://${detectedHost}:1337/api`;
  }

  return null;
}

function getApiBaseUrl() {
  // Priority 1: Use environment variable if it's a remote URL
  if (PRODUCTION_API_URL) {
    const normalizedUrl = String(PRODUCTION_API_URL).trim().replace(/\/+$/, '');
    if (normalizedUrl && !isLocalhostUrl(normalizedUrl)) {
      return /\/api$/i.test(normalizedUrl) ? normalizedUrl : `${normalizedUrl}/api`;
    }
  }

  // Priority 2: Use detected host (works on Expo Go with auto-detected IP)
  const detectedUrl = getDetectedApiBaseUrl();
  if (detectedUrl) {
    return detectedUrl;
  }

  // Priority 3: Fallback to localhost only if all else fails
  return 'http://localhost:1337/api';
}

const API_BASE_URL = getApiBaseUrl();

if (__DEV__) {
  console.log(`[API] Doctor dashboard base URL: ${API_BASE_URL}`);
  console.log(`[API] Detected Host: ${getDetectedHost()}`);
  console.log(`[API] Request timeout: ${REQUEST_TIMEOUT}ms`);
}

/**
 * Parse API response
 * @throws {ApiError} If response is not OK
 */
async function parseResponse(response) {
  const text = await response.text();
  const contentType = response.headers.get('content-type') || '';
  let data = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch (parseError) {
      const preview = text.slice(0, 120);
      if (!response.ok) {
        throw new ApiError(
          preview || `Request failed with status ${response.status}`,
          response.status,
          { raw: text, parseError: true, contentType }
        );
      }

      throw new ApiError(
        `Unexpected non-JSON response from server (status ${response.status}). Response starts with: ${preview}`,
        response.status,
        { raw: text, parseError: true, contentType }
      );
    }
  }

  if (!response.ok) {
    const message = data?.error || data?.message || text || `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status, data);
  }

  return data;
}

/**
 * Fetch with timeout
 * @throws {ApiError} If request times out
 */
async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      throw new ApiError(
        `Request timeout after ${REQUEST_TIMEOUT}ms`,
        408,
        { timeout: true }
      );
    }
    throw error;
  }
}

/**
 * Make API request with error handling
 * @throws {ApiError}
 */
async function request(path, options = {}) {
  try {
    const token = await getAuthToken();
    const response = await fetchWithTimeout(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
    });

    if (response.status === 401) {
      await clearAuthToken();
    }

    return await parseResponse(response);
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    // Network error
    throw new ApiError(
      error.message || 'Network request failed',
      null,
      { networkError: true }
    );
  }
}

export const apiConfig = {
  baseUrl: API_BASE_URL,
  timeout: REQUEST_TIMEOUT,
};

export const doctorDashboardApi = {
  login(credentials) {
    return request('/auth/login', {
      method: 'POST',
      body: credentials,
    });
  },
  getBootstrap() {
    return request('/dashboard/bootstrap');
  },
  getSummary() {
    return request('/dashboard/summary');
  },
  updateDoctorProfile(patch) {
    return request('/doctor/profile', {
      method: 'PATCH',
      body: patch,
    });
  },
  listPatients(status) {
    const query = status ? `?status=${encodeURIComponent(status)}` : '';
    return request(`/patients${query}`);
  },
  updatePatient(patientId, patch) {
    return request(`/patients/${patientId}`, {
      method: 'PATCH',
      body: patch,
    });
  },
  updatePatientStatus(patientId, patch) {
    return request(`/patients/${patientId}/status`, {
      method: 'PATCH',
      body: patch,
    });
  },
  updateSoap(patientId, patch) {
    return request(`/patients/${patientId}/soap`, {
      method: 'PATCH',
      body: patch,
    });
  },
  createPrescription(patientId, prescription) {
    return request(`/patients/${patientId}/prescriptions`, {
      method: 'POST',
      body: prescription,
    });
  },
  updatePrescription(patientId, prescriptionId, patch) {
    return request(`/patients/${patientId}/prescriptions/${prescriptionId}`, {
      method: 'PATCH',
      body: patch,
    });
  },
  deletePrescription(patientId, prescriptionId) {
    return request(`/patients/${patientId}/prescriptions/${prescriptionId}`, {
      method: 'DELETE',
    });
  },
  createLabRequest(patientId, labRequest) {
    return request(`/patients/${patientId}/lab-requests`, {
      method: 'POST',
      body: labRequest,
    });
  },
  deleteLabRequest(patientId, labRequestId) {
    return request(`/patients/${patientId}/lab-requests/${labRequestId}`, {
      method: 'DELETE',
    });
  },
  updateMedicalCertificate(patientId, certificate) {
    return request(`/patients/${patientId}/medical-certificate`, {
      method: 'PATCH',
      body: certificate,
    });
  },
  createMessage(patientId, message) {
    return request(`/patients/${patientId}/messages`, {
      method: 'POST',
      body: message,
    });
  },
  createReferral(patientId, referral) {
    return request(`/patients/${patientId}/referrals`, {
      method: 'POST',
      body: referral,
    });
  },
};
