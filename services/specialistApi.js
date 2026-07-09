import { apiConfig } from './api';
import { clearAuthToken, getAuthToken } from './authStorage';

const API_BASE_URL = apiConfig.baseUrl;
const REQUEST_TIMEOUT = apiConfig.timeout;
const SPECIALIST_STATUSES = ['Pending', 'Approved', 'Completed', 'Cancelled'];

async function parseSpecialistResponse(response) {
  const text = await response.text();
  const contentType = response.headers.get('content-type') || '';
  let data = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch (parseError) {
      // For non-JSON responses, create a JSON error response
      if (!response.ok) {
        const preview = text.slice(0, 120);
        data = {
          error: preview || `HTTP ${response.status}`,
          parseError: true,
          contentType,
          raw: text,
        };
      } else {
        // If response is OK but not JSON, that's an unexpected case
        const preview = text.slice(0, 120);
        const err = new Error(
          `Unexpected non-JSON response from Specialist API (status ${response.status}). Response starts with: ${preview}`
        );
        err.statusCode = response.status;
        err.data = { raw: text, parseError: true, contentType };
        throw err;
      }
    }
  }

  if (!response.ok) {
    const message = data?.error || data?.message || text || `Request failed with status ${response.status}`;
    const err = new Error(message);
    err.statusCode = response.status;
    err.data = data;
    throw err;
  }

  return data;
}

async function specialistRequest(path, options = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

  try {
    const token = await getAuthToken();
    const response = await fetch(`${API_BASE_URL}/specialist${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
    clearTimeout(timeoutId);
    if (response.status === 401) {
      await clearAuthToken();
    }
    return await parseSpecialistResponse(response);
  } catch (error) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      const err = new Error(`Specialist API timeout after ${REQUEST_TIMEOUT}ms`);
      err.statusCode = 408;
      throw err;
    }
    throw error;
  }
}

export const specialistApi = {
  health() {
    return specialistRequest('/health');
  },

  login(credentials) {
    return specialistRequest('/auth/login', {
      method: 'POST',
      body: credentials,
    });
  },

  getBootstrap() {
    return specialistRequest('/bootstrap');
  },

  getSummary() {
    return specialistRequest('/summary');
  },

  getProfile() {
    return specialistRequest('/profile');
  },

  updateProfile(patch) {
    return specialistRequest('/profile', {
      method: 'PATCH',
      body: patch,
    });
  },

  listReferrals(status) {
    if (status && !SPECIALIST_STATUSES.includes(status)) {
      throw new Error(`Invalid specialist status filter: ${status}`);
    }
    const query = status ? `?status=${encodeURIComponent(status)}` : '';
    return specialistRequest(`/referrals${query}`);
  },

  getReferral(referralId) {
    return specialistRequest(`/referrals/${referralId}`);
  },

  updateConsultationNotes(referralId, notes) {
    return specialistRequest(`/referrals/${referralId}/notes`, {
      method: 'PATCH',
      body: notes,
    });
  },

  updateConsultationResults(referralId, results) {
    return specialistRequest(`/referrals/${referralId}/results`, {
      method: 'PATCH',
      body: results,
    });
  },

  updateConsultationStatus(referralId, consultationStatus, rejectionNote = '') {
    if (!['Approved', 'Completed', 'Cancelled'].includes(consultationStatus)) {
      throw new Error(`Invalid consultation status: ${consultationStatus}`);
    }
    const body = { consultationStatus };
    if (rejectionNote && consultationStatus === 'Cancelled') {
      body.rejectionNote = rejectionNote;
    }
    return specialistRequest(`/referrals/${referralId}/status`, {
      method: 'PATCH',
      body,
    });
  },

  getSchedule() {
    return specialistRequest('/schedule');
  },

  updateSchedule(patch) {
    return specialistRequest('/schedule', {
      method: 'PATCH',
      body: patch,
    });
  },
};
