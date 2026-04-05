import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let cached: SupabaseClient | null | undefined;

export function isSupabaseConfigured(): boolean {
    const url = import.meta.env.VITE_SUPABASE_URL;
    const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
    return Boolean(url && key && String(url).trim() && String(key).trim());
}

export function getSupabaseClient(): SupabaseClient | null {
    if (cached !== undefined) return cached;
    if (!isSupabaseConfigured()) {
        cached = null;
        return null;
    }
    cached = createClient(
        import.meta.env.VITE_SUPABASE_URL as string,
        import.meta.env.VITE_SUPABASE_ANON_KEY as string
    );
    return cached;
}

/** Para tests o recrear cliente tras cambiar env (no usado en producción). */
export function resetSupabaseClientCache(): void {
    cached = undefined;
}
