import { createClient } from '@supabase/supabase-js';

// During Next.js build/prerendering phase on Vercel, env variables are not present.
// We use a valid-looking dummy URL and key to prevent createClient from throwing
// "supabaseUrl is required" or key validation errors and crashing the build.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder-project-id.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.dummy';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
