/**
 * Project Gamma: public configuration.
 *
 * SUPABASE_URL and SUPABASE_ANON_KEY are public by design: the anon/publishable
 * key is meant to ship to the browser. What protects the data is Row Level
 * Security in supabase/schema.sql, never secrecy of this file.
 * NEVER put the service_role / secret key here.
 *
 * Leave both empty to run in local demo mode: progress is kept in this browser
 * only (localStorage), no account needed. Handy before Supabase is set up.
 * On localhost you can force demo mode with ?local=1 even when keys are set.
 */
export const SUPABASE_URL = 'https://dbljjknjslnqcmmlpeso.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_nvBEIS5v44NRxiNpdMTrWQ_LWogBPJ3';

export const APP_VERSION = '0.1.0';
export const TIME_ZONE = 'Asia/Jerusalem';
export const MIN_PASSWORD = 8;
