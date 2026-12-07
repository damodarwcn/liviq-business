export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";
  // process.env.NEXT_PUBLIC_API_URL || "https://project.webcreationnepal.com/liviq_backend/api/v1";

export const MEDIA_BASE_URL = API_BASE_URL.replace(/\/api\/v1\/?$/, "");

export function resolveMediaUrl(path?: string | null): string | null {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${MEDIA_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export interface ApiError extends Error {
  status?: number;
  errors?: Record<string, string[]>;
}

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("liviq_token");
}

export function setAuthToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (token) {
    localStorage.setItem("liviq_token", token);
  } else {
    localStorage.removeItem("liviq_token");
  }
}

export async function apiRequest<T = any>(
  endpoint: string,
  options: RequestInit & { isFormData?: boolean } = {}
): Promise<T> {
  const token = getAuthToken();
  const headers = new Headers(options.headers || {});

  if (!options.isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  headers.set("Accept", "application/json");

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err: ApiError = new Error(
      data.message || `Request failed with status ${res.status}`
    );
    err.status = res.status;
    err.errors = data.errors;
    throw err;
  }

  return data as T;
}
