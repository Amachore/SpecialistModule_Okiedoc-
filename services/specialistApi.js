/**
 * OKIEDOC+ Specialist Module — Frontend API Service
 * Module Author: Lopez (Specialist Workflow)
 *
 * Mirrors the architecture of doctorDashboardApi in api.js.
 * All requests go to the /api/specialist/* namespace.
 */

import { apiConfig } from './api';
import { clearAuthToken, getAuthToken } from './authStorage';

const API_BASE_URL = apiConfig.baseUrl;
const REQUEST_TIMEOUT = apiConfig.timeout;

async function parseSpecialistResponse(response) {
  const text = await response.text();
  const contentType = response.headers.get('content-type') || '';
  let data = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch (parseError) {
      const preview = text.slice(0, 120);
      const err = new Error(
        `Unexpected non-JSON response from Specialist API (status ${response.status}). Response starts with: ${preview}`
      );
      err.statusCode = response.status;
      err.data = { raw: text, parseError: true, contentType };
      throw err;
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
  /** Verify specialist service is reachable */
  health() {
    return specialistRequest('/health');
  },

  /** Login — returns { token, specialist, referralQueue, summary } */
  login(credentials) {
    return specialistRequest('/auth/login', {
      method: 'POST',
      body: credentials,
    });
  },

  /** Full bootstrap payload for cold start */
  getBootstrap() {
    return specialistRequest('/bootstrap');
  },

  /** Summary stats: total, pending, accepted, inProgress, completed referrals */
  getSummary() {
    return specialistRequest('/summary');
  },

  /** Get current specialist profile */
  getProfile() {
    return specialistRequest('/profile');
  },

  /** Patch specialist profile (name, contact, availability, etc.) */
  updateProfile(patch) {
    return specialistRequest('/profile', {
      method: 'PATCH',
      body: patch,
    });
  },

  /**
   * List all referrals, optionally filtered by status.
   * @param {string} [status] - 'Pending' | 'Accepted' | 'Rejected' | omit for all
   */
  listReferrals(status) {
    const query = status ? `?status=${encodeURIComponent(status)}` : '';
    return specialistRequest(`/referrals${query}`);
  },

  /** Get a single referral by ID */
  getReferral(referralId) {
    return specialistRequest(`/referrals/${referralId}`);
  },

  /** Accept a pending referral */
  acceptReferral(referralId) {
    return specialistRequest(`/referrals/${referralId}/accept`, {
      method: 'POST',
    });
  },

  /**
   * Reject a pending referral with a mandatory note.
   * @param {string} referralId
   * @param {string} rejectionNote - Required, will be sanitized on the server.
   */
  rejectReferral(referralId, rejectionNote) {
    return specialistRequest(`/referrals/${referralId}/reject`, {
      method: 'POST',
      body: { rejectionNote },
    });
  },

  /**
   * Save specialist clinical notes for an accepted referral.
   * @param {string} referralId
   * @param {{ clinicalFindings, specializedAssessment, treatmentPlan }} notes
   */
  updateConsultationNotes(referralId, notes) {
    return specialistRequest(`/referrals/${referralId}/notes`, {
      method: 'PATCH',
      body: notes,
    });
  },

  /**
   * Save consultation results (diagnosis, recommendations, feedback to referring GP).
   * @param {string} referralId
   * @param {{ diagnosis, recommendations, referralFeedback }} results
   */
  updateConsultationResults(referralId, results) {
    return specialistRequest(`/referrals/${referralId}/results`, {
      method: 'PATCH',
      body: results,
    });
  },

  /**
   * Update consultation status.
   * @param {string} referralId
   * @param {'In Progress'|'Completed'|'Cancelled'} consultationStatus
   */
  updateConsultationStatus(referralId, consultationStatus) {
    return specialistRequest(`/referrals/${referralId}/status`, {
      method: 'PATCH',
      body: { consultationStatus },
    });
  },

  /** Get specialist schedule (availability + directBookingsEnabled) */
  getSchedule() {
    return specialistRequest('/schedule');
  },

  /**
   * Update specialist schedule.
   * @param {{ availability?: AvailabilitySlot[], directBookingsEnabled?: boolean }} patch
   */
  updateSchedule(patch) {
    return specialistRequest('/schedule', {
      method: 'PATCH',
      body: patch,
    });
  },
};
