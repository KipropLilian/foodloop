const API_URL = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/+$/, '');

export interface User {
  id: number;
  email: string;
  name: string;
  role: 'DONOR' | 'RESIDENT';
}

export interface Session {
  token: string;
  user: User;
}

// Sends a JSON request to the API. Throws an Error with the server's message on failure.
export async function apiFetch<T>(
  path: string,
  options: { method?: string; body?: unknown; token?: string | null } = {},
): Promise<T> {
  if (!API_URL) throw new Error('VITE_API_URL is not set. Check web/.env and restart the dev server.');

  const headers: Record<string, string> = {};
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (options.token) headers.Authorization = `Bearer ${options.token}`;

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new Error('Could not reach the FoodLoop server. Is the API running?');
  }

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = (await res.json()) as { message?: string | string[] };
      if (data.message) message = Array.isArray(data.message) ? data.message.join(', ') : data.message;
    } catch {
      // No JSON body: keep the generic message.
    }
    throw new Error(message);
  }

  return (await res.json()) as T;
}

const SESSION_KEY = 'foodloop-session';

export function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

export function saveSession(session: Session | null) {
  if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  else localStorage.removeItem(SESSION_KEY);
}

export interface Reservation {
  id: number;
  listingId: number;
  residentId: number;
  portions: number;
  status: 'ACTIVE' | 'CANCELLED';
  createdAt: string;
  listing?: { id: number; description: string; pickupStart: string; pickupEnd: string };
}
