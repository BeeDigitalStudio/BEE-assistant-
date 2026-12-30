import { apiClient } from './client.js';

export async function createChatSession() {
  const { data } = await apiClient.post('/chat/session', { channel: 'web_widget' });
  return data;
}

export async function sendChatMessage({ sessionId, sessionToken, message, quickAction }) {
  const { data } = await apiClient.post(
    '/chat/message',
    { sessionId, message, quickAction },
    { headers: { 'X-Chat-Token': sessionToken } }
  );
  return data;
}

export async function fetchChatHistory({ sessionId, sessionToken }) {
  const { data } = await apiClient.get(`/chat/history/${sessionId}`, {
    headers: { 'X-Chat-Token': sessionToken },
  });
  return data;
}

export async function escalateChat({ sessionId, sessionToken, reason, visitorName, visitorEmail }) {
  const { data } = await apiClient.post(
    '/chat/escalate',
    { sessionId, reason, visitorName, visitorEmail },
    { headers: { 'X-Chat-Token': sessionToken } }
  );
  return data;
}

export async function fetchPublicSettings() {
  const { data } = await apiClient.get('/knowledge/settings');
  return data;
}

export async function fetchHealth() {
  const { data } = await apiClient.get('/health');
  return data;
}
