import { cookies } from "next/headers";
import { createClient as createSupabaseClient, type SupabaseClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/serviceRole";

function getSupabasePublicEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error("Supabase server environment variables are missing.");
  }

  return { url, key };
}

let cookielessPublicClient: SupabaseClient | null = null;

/** Leituras públicas sem `cookies()` — compatível com ISR e `unstable_cache`. */
export function createCookielessPublicClient() {
  if (cookielessPublicClient) {
    return cookielessPublicClient;
  }

  const { url, key } = getSupabasePublicEnv();
  cookielessPublicClient = createSupabaseClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  });

  return cookielessPublicClient;
}

export async function createClient() {
  const cookieStore = await cookies();
  const { url, key } = getSupabasePublicEnv();

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Server Components cannot set cookies; middleware handles session refresh.
        }
      }
    }
  });
}

export async function createPublicReadClient() {
  return createCookielessPublicClient();
}

export function createServiceRoleClient() {
  return createServiceRoleSupabaseClient();
}
