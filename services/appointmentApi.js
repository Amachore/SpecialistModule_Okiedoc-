import { apiConfig } from './api';
import { clearAuthToken, getAuthToken } from './authStorage';

const API_BASE_URL = apiConfig.baseUrl;
const REQUEST_TIMEOUT = apiConfig.timeout;

async function parseAppointmentResponse(response) {
  const text = await response.text();
  const contentType = response.headers.get('content-type') || '';
  let data = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch (parseError) {
      const preview = text.slice(0, 120);
      const err = new Error(
        `Unexpected non-JSON response from Appointment API (status ${response.status}). Response starts with: ${preview}`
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

async function appointmentRequest(path, options = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

  try {
    const token = await getAuthToken();
    const response = await fetch(`${API_BASE_URL}${path}`, {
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
    return await parseAppointmentResponse(response);
  } catch (error) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      const err = new Error(`Appointment API timeout after ${REQUEST_TIMEOUT}ms`);
      err.statusCode = 408;
      throw err;
    }
    throw error;
  }
}

export const specialistAppointmentApi = {
  listAppointments() {
    return appointmentRequest('/appointments');
  },

  getAppointment(appointmentId) {
    return appointmentRequest(`/appointments/${appointmentId}`);
  },

  updateAppointmentStatus(appointmentId, status) {
    return appointmentRequest(`/appointments/${appointmentId}/status`, {
      method: 'PATCH',
      body: { status },
    });
  },
};
