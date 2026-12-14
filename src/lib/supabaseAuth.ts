export interface SupabaseAuthUser {
  id: string;
  email: string;
  name: string;
  phone: string;
}

export interface SupabaseAuthResponse {
  handled: boolean;
  ok: boolean;
  user?: SupabaseAuthUser;
  error?: string;
}

function getSupabaseConfig(): { url: string; anonKey: string } | null {
  const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
  const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();
  if (!rawUrl || !anonKey) {
    return null;
  }
  try {
    const parsed = new URL(rawUrl);
    const isLocalDev =
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1');
    if (parsed.protocol !== 'https:' && !isLocalDev) {
      return null;
    }
    return { url: parsed.origin + parsed.pathname.replace(/\/$/, ''), anonKey };
  } catch {
    return null;
  }
}

export async function supabaseSignUp(payload: {
  name: string;
  email: string;
  phone: string;
  password: string;
}): Promise<SupabaseAuthResponse> {
  const cfg = getSupabaseConfig();
  if (!cfg) return { handled: false, ok: false };

  try {
    const res = await fetch(`${cfg.url}/auth/v1/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: cfg.anonKey,
      },
      body: JSON.stringify({
        email: payload.email.trim().toLowerCase(),
        password: payload.password,
        data: {
          full_name: payload.name.trim(),
          phone: payload.phone.replace(/\D/g, '').slice(-10),
        },
      }),
    });

    const body = await res.json();
    if (!res.ok) {
      return {
        handled: true,
        ok: false,
        error: body.msg || body.error_description || body.message || 'Unable to create account with Supabase.',
      };
    }

    const userObj = body.user ?? body;
    return {
      handled: true,
      ok: true,
      user: {
        id: userObj.id || `sb-${Date.now()}`,
        email: userObj.email || payload.email.trim().toLowerCase(),
        name: userObj.user_metadata?.full_name || payload.name.trim(),
        phone: userObj.user_metadata?.phone || payload.phone.replace(/\D/g, '').slice(-10),
      },
    };
  } catch {
    return {
      handled: true,
      ok: false,
      error: 'Network error while connecting to Supabase Auth.',
    };
  }
}

export async function supabaseSignIn(email: string, password: string): Promise<SupabaseAuthResponse> {
  const cfg = getSupabaseConfig();
  if (!cfg) return { handled: false, ok: false };

  try {
    const res = await fetch(`${cfg.url}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: cfg.anonKey,
      },
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        password,
      }),
    });

    const body = await res.json();
    if (!res.ok) {
      return {
        handled: true,
        ok: false,
        error: body.error_description || body.msg || 'Invalid login credentials.',
      };
    }

    const userObj = body.user ?? {};
    const displayName =
      userObj.user_metadata?.full_name ||
      (userObj.email ? String(userObj.email).split('@')[0] : 'Shopper');

    return {
      handled: true,
      ok: true,
      user: {
        id: userObj.id || `sb-${Date.now()}`,
        email: userObj.email || email.trim().toLowerCase(),
        name: displayName,
        phone: userObj.user_metadata?.phone || '',
      },
    };
  } catch {
    return {
      handled: true,
      ok: false,
      error: 'Network error while connecting to Supabase Auth.',
    };
  }
}

export async function supabaseRecoverPassword(email: string): Promise<SupabaseAuthResponse> {
  const cfg = getSupabaseConfig();
  if (!cfg) return { handled: false, ok: false };

  try {
    const res = await fetch(`${cfg.url}/auth/v1/recover`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: cfg.anonKey,
      },
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
      }),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      return {
        handled: true,
        ok: false,
        error: body.msg || body.error_description || 'Could not send password recovery email.',
      };
    }

    return { handled: true, ok: true };
  } catch {
    return {
      handled: true,
      ok: false,
      error: 'Network error while connecting to Supabase Auth.',
    };
  }
}
