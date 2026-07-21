/** Normalize Supabase project URL (strip /rest/v1 suffix if present). */
export function normalizeSupabaseUrl(url: string): string {
  return url.replace(/\/rest\/v1\/?$/, '').replace(/\/$/, '');
}

function requireEnv(value: string | undefined, name: string): string {
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

const supabaseUrl = normalizeSupabaseUrl(
  requireEnv(import.meta.env.VITE_SUPABASE_URL, 'VITE_SUPABASE_URL'),
);

export const tmdbConfig = {
  supabaseUrl,
  supabaseAnonKey: requireEnv(import.meta.env.VITE_SUPABASE_ANON_KEY, 'VITE_SUPABASE_ANON_KEY'),
  proxyUrl:
    import.meta.env.VITE_TMDB_PROXY_URL ??
    `${supabaseUrl}/functions/v1/tmdb-proxy`,
  imageBaseUrl: import.meta.env.VITE_TMDB_IMAGE_BASE ?? 'https://image.tmdb.org/t/p',
} as const;
