import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL as string;
const anon = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY as string;

// Debug opcional; puedes borrar luego
if (!url) console.log('ENV MISSING: EXPO_PUBLIC_SUPABASE_URL');
if (!anon) console.log('ENV MISSING: EXPO_PUBLIC_SUPABASE_ANON_KEY');


export const supabase = createClient(url, anon, {
  auth: { persistSession: true, autoRefreshToken: true },
});
