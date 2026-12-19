const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8000";
const TOKEN_KEY = "token";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function apiFetch<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  if (res.status === 401) clearToken(); // expired or missing token: force login again
  if (!res.ok) throw new ApiError(res.status, await res.text());
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

// One function per endpoint. The paths are my assumptions, so check them against /docs.
export const api = {
  signup: (email: string, password: string) =>
    apiFetch("/auth/signup", { method: "POST", body: JSON.stringify({ email, password }) }),

  login: (email: string, password: string) =>
    apiFetch<{ access_token?: string; token?: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  getFindings: () => apiFetch("/compliance/findings"),

  resolveFinding: (id: number | string) =>
    apiFetch(`/compliance/findings/${id}/resolve`, { method: "POST" }),

  uploadDocument: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return apiFetch("/documents/upload", { method: "POST", body: form });
  },

  chat: (message: string) =>
    apiFetch<{ answer: string }>("/chat", {
      method: "POST",
      body: JSON.stringify({ message }),
    }),

  getMemories: () => apiFetch("/memory"),
};
