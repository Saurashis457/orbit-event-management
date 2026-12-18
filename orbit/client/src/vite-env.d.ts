export type Calendar = { _id: string; name: string; description?: string; color?: string; cover?: string; category?: string; location?: string; slug?: string };
export type OrbitEvent = { _id: string; title: string; isPublic?: boolean; start: string; location?: string; price: number; image?: string; end?: string; description?: string; timezone?: string; capacity?: number; requiresApproval?: boolean; calendar?: { _id?: string; name: string; category?: string } };
export type Person = { _id: string; createdAt: string; user: { name: string; email: string } };

type ApiOptions = { method?: string; body?: unknown; auth?: boolean };

/** Calls the real Orbit API only. Network/server errors are surfaced to the UI. */
export async function api<T>(path: string, opts: ApiOptions = {}): Promise<T> {
  const token = localStorage.getItem("token");
  const headers: Record<string, string> = { Accept: "application/json" };
  if (opts.body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${import.meta.env.VITE_API_URL || ""}/api${path}`, {
      method: opts.method ?? (opts.body !== undefined ? "POST" : "GET"),
      headers,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    });
  } catch {
    throw new Error("Cannot reach the Orbit server. Make sure the backend is running and try again.");
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 && opts.auth !== false) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.dispatchEvent(new Event("orbit:unauthorized"));
    }
    throw new Error(data?.error || `Request failed (${response.status}). Please try again.`);
  }
  return data as T;
}

export type Registration = { _id:string; event: { _id:string; title:string; start:string; location?:string } | null; ticket:string; status:'pending'|'confirmed'; checkedInAt?:string };
