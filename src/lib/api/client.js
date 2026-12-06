import { siteConfig } from "@/config/site";
import { parseApiError, wrapFetchError } from "./problem";
import {
  clearStoredSession,
  getStoredSession,
  setStoredSession,
} from "@/lib/auth/sessionStore";

/** Allow Render free-tier cold start + Neon wakeup without premature aborts. */
const DEFAULT_TIMEOUT_MS = 45_000;
const ACCESS_TOKEN_REFRESH_SKEW_MS = 30_000;

let refreshInFlight = null;

function buildUrl(path) {
  const base = (siteConfig.api.baseUrl || "").replace(/\/+$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalizedPath}`;
}

async function rawFetch(path, options = {}) {
  const { timeout = DEFAULT_TIMEOUT_MS, body, headers = {}, ...rest } = options;
  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), timeout);

  const requestHeaders = {
    Accept: "application/json",
    ...headers,
  };

  if (body !== undefined && body !== null && typeof body === "object") {
    requestHeaders["Content-Type"] = "application/json";
  }

  try {
    const response = await fetch(buildUrl(path), {
      credentials: "omit",
      ...rest,
      headers: requestHeaders,
      body:
        body !== undefined && body !== null && typeof body === "object"
          ? JSON.stringify(body)
          : body,
      signal: controller.signal,
    });

    clearTimeout(timerId);

    if (!response.ok) {
      throw await parseApiError(response);
    }

    if (response.status === 204) {
      return null;
    }

    const contentType = response.headers.get("Content-Type") ?? "";
    if (contentType.includes("application/json")) {
      const text = await response.text();
      return text ? JSON.parse(text) : null;
    }

    return null;
  } catch (error) {
    clearTimeout(timerId);
    throw wrapFetchError(error);
  }
}

/**
 * Single-flight refresh lock so parallel 401/expiring requests share one
 * POST /api/v1/auth/refresh call and never trip Spring Boot refresh reuse detection.
 */
export async function refreshSessionTokens() {
  if (refreshInFlight) {
    return refreshInFlight;
  }

  const current = getStoredSession();
  if (!current?.refreshToken) {
    clearStoredSession();
    return null;
  }

  refreshInFlight = (async () => {
    try {
      const data = await rawFetch("/api/v1/auth/refresh", {
        method: "POST",
        body: { refreshToken: current.refreshToken },
      });
      if (!data?.accessToken || !data?.refreshToken) {
        clearStoredSession();
        return null;
      }
      const expiresInMs = (Number(data.expiresIn) || 900) * 1000;
      return setStoredSession({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        expiresAt: Date.now() + expiresInMs,
        user: current.user ?? null,
      });
    } catch (error) {
      if (error?.status === 401 || error?.code === "AUTH_REFRESH_TOKEN_INVALID") {
        clearStoredSession();
      }
      throw error;
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

async function resolveAccessToken() {
  const session = getStoredSession();
  if (!session?.accessToken) {
    if (session?.refreshToken) {
      const refreshed = await refreshSessionTokens();
      return refreshed?.accessToken ?? null;
    }
    return null;
  }

  if (
    session.expiresAt &&
    Date.now() + ACCESS_TOKEN_REFRESH_SKEW_MS >= session.expiresAt &&
    session.refreshToken
  ) {
    try {
      const refreshed = await refreshSessionTokens();
      if (refreshed?.accessToken) {
        return refreshed.accessToken;
      }
    } catch {
      // Fall through and let the request attempt / handle 401 cleanly.
    }
  }

  return session.accessToken;
}

/**
 * Low-level API request helper matching ByteURL Spring Boot REST & CORS rules.
 *
 * @param {string} path
 * @param {RequestInit & { timeout?: number; auth?: boolean; body?: unknown }} [options]
 * @returns {Promise<any>}
 */
export async function apiFetch(path, options = {}) {
  const { auth = false, headers = {}, ...rest } = options;

  if (!auth) {
    return rawFetch(path, { ...rest, headers });
  }

  let token = await resolveAccessToken();
  if (!token) {
    clearStoredSession();
    throw await parseApiError(
      new Response(
        JSON.stringify({
          title: "Unauthorized",
          code: "AUTH_UNAUTHENTICATED",
          detail: "Authentication is required.",
        }),
        {
          status: 401,
          headers: { "Content-Type": "application/problem+json" },
        }
      )
    );
  }

  try {
    return await rawFetch(path, {
      ...rest,
      headers: {
        ...headers,
        Authorization: `Bearer ${token}`,
      },
    });
  } catch (error) {
    if (error?.status === 401) {
      const session = getStoredSession();
      if (session?.refreshToken) {
        try {
          const refreshed = await refreshSessionTokens();
          if (refreshed?.accessToken) {
            return await rawFetch(path, {
              ...rest,
              headers: {
                ...headers,
                Authorization: `Bearer ${refreshed.accessToken}`,
              },
            });
          }
        } catch (refreshError) {
          throw refreshError;
        }
      }
      clearStoredSession();
    }
    throw error;
  }
}
