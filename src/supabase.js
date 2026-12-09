import { createClient } from '@supabase/supabase-js'

// Az URL és a publishable (anon) kulcs nyilvános, a védelmet az adatbázis RLS-szabályai adják
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
)
