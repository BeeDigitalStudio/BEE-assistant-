const SESSION_KEY = 'bee_assistant_session_v1';

export function loadSavedSession() {
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.sessionId && parsed?.sessionToken) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveSession({ sessionId, sessionToken }) {
  try {
    window.sessionStorage.setItem(
      SESSION_KEY,
      JSON.stringify({ sessionId, sessionToken })
    );
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }
}

export function clearSavedSession() {
  try {
    window.sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore
  }
}
