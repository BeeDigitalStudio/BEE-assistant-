import { apiClient, withAdminAuth } from './client.js';

export async function fetchAdminAnalytics(token) {
  const { data } = await apiClient.get('/admin/analytics', withAdminAuth(token));
  return data;
}

export async function fetchAdminLeads(token, params = {}) {
  const { data } = await apiClient.get('/admin/leads', {
    ...withAdminAuth(token),
    params,
  });
  return data;
}

export async function fetchAdminLeadDetail(token, id) {
  const { data } = await apiClient.get(`/admin/leads/${id}`, withAdminAuth(token));
  return data;
}

export async function updateAdminLead(token, id, payload) {
  const { data } = await apiClient.patch(`/admin/leads/${id}`, payload, withAdminAuth(token));
  return data;
}

export async function fetchAdminConversations(token, params = {}) {
  const { data } = await apiClient.get('/admin/conversations', {
    ...withAdminAuth(token),
    params,
  });
  return data;
}

export async function fetchAdminConversationDetail(token, id) {
  const { data } = await apiClient.get(`/admin/conversations/${id}`, withAdminAuth(token));
  return data;
}

export async function updateAdminConversation(token, id, payload) {
  const { data } = await apiClient.patch(
    `/admin/conversations/${id}`,
    payload,
    withAdminAuth(token)
  );
  return data;
}

export async function fetchAdminKnowledge(token) {
  const { data } = await apiClient.get('/admin/knowledge', withAdminAuth(token));
  return data;
}

export async function createAdminKnowledge(token, payload) {
  const { data } = await apiClient.post('/admin/knowledge', payload, withAdminAuth(token));
  return data;
}

export async function updateAdminKnowledge(token, id, payload) {
  const { data } = await apiClient.patch(
    `/admin/knowledge/${id}`,
    payload,
    withAdminAuth(token)
  );
  return data;
}

export async function deleteAdminKnowledge(token, id) {
  const { data } = await apiClient.delete(`/admin/knowledge/${id}`, withAdminAuth(token));
  return data;
}

export async function fetchAdminSettings(token) {
  const { data } = await apiClient.get('/admin/settings', withAdminAuth(token));
  return data;
}

export async function updateAdminSettings(token, payload) {
  const { data } = await apiClient.patch('/admin/settings', payload, withAdminAuth(token));
  return data;
}
