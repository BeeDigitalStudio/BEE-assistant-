import { getStore } from '../repositories/dataStore.js';
import { QUICK_ACTIONS } from '../repositories/seedData.js';
import { sanitizePlainLine, sanitizeText } from '../utils/sanitize.js';

export async function getPublicSettings() {
  const settings = await getStore().getSettings();
  return {
    welcomeMessage: settings.welcome_message,
    isAvailable: Boolean(settings.is_available),
    availabilityMessage: settings.availability_message,
    businessName: settings.business_name,
    businessTagline: settings.business_tagline,
    quickActions: QUICK_ACTIONS,
  };
}

export async function getAdminSettings() {
  return getStore().getSettings();
}

export async function updateAdminSettings(input) {
  const patch = {};
  if (input.welcome_message !== undefined) {
    patch.welcome_message = sanitizeText(input.welcome_message, 1000);
  }
  if (input.is_available !== undefined) patch.is_available = input.is_available;
  if (input.availability_message !== undefined) {
    patch.availability_message = sanitizePlainLine(input.availability_message, 250);
  }
  if (input.business_name !== undefined) {
    patch.business_name = sanitizePlainLine(input.business_name, 150);
  }
  if (input.business_tagline !== undefined) {
    patch.business_tagline = sanitizePlainLine(input.business_tagline, 200);
  }
  if (input.business_email !== undefined) {
    patch.business_email = input.business_email ? input.business_email.trim().toLowerCase() : null;
  }
  if (input.business_website !== undefined) {
    patch.business_website = input.business_website ? input.business_website.trim() : null;
  }
  if (input.notification_email !== undefined) {
    patch.notification_email = input.notification_email
      ? input.notification_email.trim().toLowerCase()
      : null;
  }
  if (input.notify_on_new_lead !== undefined) patch.notify_on_new_lead = input.notify_on_new_lead;
  if (input.notify_on_escalation !== undefined) {
    patch.notify_on_escalation = input.notify_on_escalation;
  }
  if (input.retention_days !== undefined) patch.retention_days = input.retention_days;

  return getStore().updateSettings(patch);
}
