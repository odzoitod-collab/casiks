import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseKey);

export interface DbUser {
  user_id: number;
  username: string | null;
  first_name: string | null;
  balance: number;
  luck: number;
  referrer_id: number | null;
  photo_url: string | null;
  created_at: string;
}
