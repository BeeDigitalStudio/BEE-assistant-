import axios from 'axios';
import { clientEnv } from '../config/env.js';

export const apiClient = axios.create({
  baseURL: clientEnv.apiBaseUrl,
  timeout: 25_000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function extractApiError(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.response?.data?.error?.message) {
    return error.response.data.error.message;
  }
  if (error?.code === 'ECONNABORTED') {
    return 'The request timed out. Please check your connection and try again.';
  }
  if (!error?.response) {
    return 'Unable to reach BEE Assistant right now. Please check that the server is running and try again.';
  }
  return fallback;
}

export function withAdminAuth(token) {
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
}
