import { siteConfig } from "@/config/site";
import { parseApiError } from "./problem";

/**
 * Credentials policy for all API requests.
 * TOKEN STORAGE IS NOT DECIDED. Set this constant to the correct
 * RequestCredentials value ("include" | "same-origin" | "omit") once
 * the token storage strategy is chosen and the auth backend ships.
 */
export const API_CREDENTIALS_POLICY = "omit";

/** Default request timeout in milliseconds. */
const DEFAULT_TIMEOUT_MS = 15_000;

/**
 * Low-level fetch wrapper.
 * - Sets `Accept: application/json`.
 * - Sends JSON bodies when `body` is an object.
 * - Aborts after DEFAULT_TIMEOUT_MS.
 * - On non-OK responses, throws ApiError (parsed from RFC 9457).
 * - On network failure, throws NetworkError.
 *
 * @param {string} path - Path relative to the API base URL (must start with /).
 * @param {RequestInit & { timeout?: number }} [options]
 * @returns {Promise<unknown>} Parsed JSON response body.
 */
export async function apiFetch(path, options = {}) {
  const { timeout = DEFAULT_TIMEOUT_MS, body, headers = {}, ...rest } = options;

  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), timeout);

  const url = `${siteConfig.api.baseUrl}${path}`;

  const requestHeaders = {
    Accept: "application/json",
    ...headers,
  };

  if (body !== undefined && body !== null && typeof body === "object") {
    requestHeaders["Content-Type"] = "application/json";
  }

  try {
    const response = await fetch(url, {
      credentials: API_CREDENTIALS_POLICY,
      ...rest,
      headers: requestHeaders,
      body:
        body !== undefined && typeof body === "object"
          ? JSON.stringify(body)
          : body,
      signal: controller.signal,
    });

    clearTimeout(timerId);

    if (!response.ok) {
      throw await parseApiError(response);
    }

    const contentType = response.headers.get("Content-Type") ?? "";
    if (contentType.includes("application/json")) {
      return response.json();
    }

    return null;
  } catch (error) {
    clearTimeout(timerId);
    throw error;
  }
}
