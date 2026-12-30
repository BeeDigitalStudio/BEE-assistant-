import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { serviceUnavailable } from '../utils/ApiError.js';
import { createMemoryStore } from './memoryStore.js';
import { createSupabaseStore } from './supabaseStore.js';

let activeStore = null;

export function getStore() {
  if (activeStore) return activeStore;

  if (env.storageMode === 'supabase') {
    activeStore = createSupabaseStore();
    return activeStore;
  }

  if (env.storageMode === 'memory') {
    activeStore = createMemoryStore();
    logger.warn(
      'Running with explicit non-persistent memory store. Configure SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY for PostgreSQL persistence.'
    );
    return activeStore;
  }

  throw serviceUnavailable(
    'Database is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or set ALLOW_IN_MEMORY_FALLBACK=true in development only).'
  );
}

/**
 * Allows automated tests to inject or swap a clean store instance.
 */
export function setStoreForTesting(store) {
  activeStore = store;
}
