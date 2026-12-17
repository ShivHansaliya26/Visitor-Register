import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL ?? '').trim();
const supabaseKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();

// Helpful hints in the browser console (F12 -> Console)
console.log('Supabase URL being used:', supabaseUrl || '(MISSING)');
console.log('Supabase key starts with:', supabaseKey ? supabaseKey.slice(0, 12) + '...' : '(MISSING)');
if (/\/rest\/v1/.test(supabaseUrl) || !/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(supabaseUrl)) {
  console.warn('URL looks wrong. It should be exactly https://YOUR-PROJECT-ID.supabase.co');
}

export const supabase = createClient(supabaseUrl || 'https://missing.supabase.co', supabaseKey || 'missing');
