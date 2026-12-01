export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";

export const REALTIME_BASE_URL =
  process.env.NEXT_PUBLIC_REALTIME_URL || "http://localhost:4000";

export const CORE_ORIGIN = API_BASE_URL.replace(/\/api\/v1\/?$/, "");

export const DEFAULT_AVATAR_URL = "/avatars/default.svg";

export function resolveMediaUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith("https://cdn.amoura.local/")) {
    const rel = trimmed
      .replace("https://cdn.amoura.local/", "/uploads/")
      .replace(/\.(jpg|jpeg|png)$/i, ".svg");
    return `${CORE_ORIGIN}${rel}`;
  }
  if (trimmed.startsWith("https://kyc.amoura.local/")) {
    const rel = trimmed
      .replace("https://kyc.amoura.local/", "/uploads/kyc/")
      .replace(/\.(jpg|jpeg|png)$/i, ".svg");
    return `${CORE_ORIGIN}${rel}`;
  }
  if (trimmed.startsWith("/uploads/")) {
    return `${CORE_ORIGIN}${trimmed}`;
  }
  return trimmed;
}

export interface ApiErrorPayload {
  status?: number;
  code?: string;
  message?: string;
  details?: Record<string, string>;
}

export class ApiClientError extends Error {
  status: number;
  code: string;
  details?: Record<string, string>;

  constructor(status: number, code: string, message: string, details?: Record<string, string>) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export interface StoredUser {
  id: number;
  email: string;
  soDienThoai?: string | null;
  vaiTro: "USER" | "ADMIN";
  trangThai: string;
  hoTen: string;
  anhDaiDien?: string | null;
  trangThaiKyc: string;
  soDuXu: number;
}

const ACCESS_TOKEN_KEY = "amoura_access_token";
const REFRESH_TOKEN_KEY = "amoura_refresh_token";
const USER_KEY = "amoura_user";

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function getStoredUser(): StoredUser | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredUser;
  } catch {
    return null;
  }
}

export function saveAuthSession(payload: {
  accessToken: string;
  refreshToken: string;
  user: StoredUser;
}) {
  if (typeof window === "undefined") return;
  localStorage.setItem(ACCESS_TOKEN_KEY, payload.accessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, payload.refreshToken);
  localStorage.setItem(USER_KEY, JSON.stringify(payload.user));
  window.dispatchEvent(new CustomEvent("amoura:auth-updated"));
}

export function updateStoredUser(patch: Partial<StoredUser>) {
  const cur = getStoredUser();
  if (!cur || typeof window === "undefined") return;
  localStorage.setItem(USER_KEY, JSON.stringify({ ...cur, ...patch }));
  window.dispatchEvent(new CustomEvent("amoura:auth-updated"));
}

export function clearAuthSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { skipAuth?: boolean } = {}
): Promise<T> {
  const { skipAuth, headers, ...rest } = options;
  const finalHeaders = new Headers(headers || {});
  if (!finalHeaders.has("Content-Type") && !(rest.body instanceof FormData)) {
    finalHeaders.set("Content-Type", "application/json; charset=utf-8");
  }
  if (!skipAuth) {
    const token = getAccessToken();
    if (token) {
      finalHeaders.set("Authorization", `Bearer ${token}`);
    }
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: finalHeaders,
  });

  if (res.status === 401 && !skipAuth && getRefreshToken()) {
    const refreshed = await tryRefreshToken();
    if (refreshed) {
      finalHeaders.set("Authorization", `Bearer ${refreshed}`);
      const retryRes = await fetch(`${API_BASE_URL}${path}`, {
        ...rest,
        headers: finalHeaders,
      });
      return parseResponse<T>(retryRes);
    }
  }

  return parseResponse<T>(res);
}

async function tryRefreshToken(): Promise<string | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;
  try {
    const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) {
      clearAuthSession();
      return null;
    }
    const data = await res.json();
    saveAuthSession(data);
    return data.accessToken;
  } catch {
    clearAuthSession();
    return null;
  }
}

async function parseResponse<T>(res: Response): Promise<T> {
  const text = await res.text();
  let json: unknown = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }
  if (!res.ok) {
    const err = (json || {}) as ApiErrorPayload;
    const fieldMsg = err.details
      ? Object.values(err.details).filter(Boolean).join(" • ")
      : "";
    throw new ApiClientError(
      res.status,
      err.code || "REQUEST_FAILED",
      fieldMsg || err.message || `Yêu cầu thất bại (HTTP ${res.status})`,
      err.details
    );
  }
  return json as T;
}

export async function uploadMedia(file: File, folder = "general"): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  form.append("folder", folder);
  const res = await apiFetch<{ url: string }>("/media/upload", {
    method: "POST",
    body: form,
  });
  return res.url;
}
