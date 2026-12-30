import { apiClient } from './client.js';

export async function submitProjectInquiry(payload, sessionToken) {
  const headers = sessionToken ? { 'X-Chat-Token': sessionToken } : {};
  const { data } = await apiClient.post('/leads', payload, { headers });
  return data;
}
