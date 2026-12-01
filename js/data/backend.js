/**
 * Picks the backend: Supabase when js/config.js has keys, otherwise the local
 * demo. On localhost, ?local=1 forces the demo even when keys are set.
 */
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../config.js';
import { createSupabaseBackend } from './supabase-backend.js';
import { createLocalBackend } from './local-backend.js';

export function createBackend() {
  const isLocalhost = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  const forceLocal = isLocalhost && new URLSearchParams(location.search).has('local');
  if (SUPABASE_URL && SUPABASE_ANON_KEY && !forceLocal) {
    return createSupabaseBackend(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
  return createLocalBackend();
}
