// File: src/lib/supabase/client.ts
import { createBrowserClient } from "@supabase/ssr";

function parseDocumentCookies(): Record<string, string> {
  if (typeof document === "undefined") return {};
  const out: Record<string, string> = {};
  const raw = document.cookie || "";
  raw.split(";").forEach((part) => {
    const p = part.trim();
    if (!p) return;
    const eq = p.indexOf("=");
    if (eq === -1) return;
    const k = p.slice(0, eq).trim();
    const v = p.slice(eq + 1);
    out[k] = decodeURIComponent(v);
  });
  return out;
}

function setDocumentCookie(name: string, value: string, options?: any) {
  if (typeof document === "undefined") return;

  const parts: string[] = [];
  parts.push(`${name}=${encodeURIComponent(value)}`);

  const path = options?.path ?? "/";
  parts.push(`Path=${path}`);

  if (options?.maxAge != null) parts.push(`Max-Age=${options.maxAge}`);
  if (options?.expires) {
    const d = options.expires instanceof Date ? options.expires : new Date(options.expires);
    parts.push(`Expires=${d.toUTCString()}`);
  }

  if (options?.sameSite) parts.push(`SameSite=${options.sameSite}`);
  if (options?.secure) parts.push("Secure");

  document.cookie = parts.join("; ");
}

export const supabaseClient = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  {
    cookies: {
      getAll() {
        const map = parseDocumentCookies();
        return Object.entries(map).map(([name, value]) => ({ name, value }));
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          setDocumentCookie(name, value, options);
        });
      },
    },
  }
);
