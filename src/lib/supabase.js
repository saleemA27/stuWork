import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

/**
 * Supabase client ready for production integration.
 * When VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are not configured,
 * StuWork runs in transparent local demo mode using browser storage.
 */
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null

/**
 * Initiates Google OAuth via Supabase when configured.
 * Throws a structured error when running without backend credentials
 * so the UI never pretends Google OAuth succeeded.
 */
export async function signInWithGoogleOAuth() {
  if (!supabase) {
    throw new Error(
      'Google OAuth requires Supabase configuration (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY).'
    )
  }

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/auth`,
      queryParams: {
        access_type: 'offline',
        prompt: 'consent',
      },
    },
  })

  if (error) throw error
  return data
}
