const requiredClientEnv = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
};

export function getSupabaseClientEnv() {
  const missing = Object.entries(requiredClientEnv)
    .filter(([, value]) => !value)
    .map(([key]) => key);

  if (missing.length > 0) {
    throw new Error(`Missing Supabase environment values: ${missing.join(", ")}`);
  }

  return requiredClientEnv as { supabaseUrl: string; supabaseAnonKey: string };
}

export const serverSecrets = {
  supabaseSecretKey: process.env.SUPABASE_SECRET_KEY,
  openaiApiKey: process.env.OPENAI_API_KEY,
};
