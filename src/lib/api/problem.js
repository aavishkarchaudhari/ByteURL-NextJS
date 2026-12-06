/**
 * RFC 9457 Problem Details parser.
 * Produces ApiError from HTTP error responses and NetworkError for network/timeout failures.
 */

export class ApiError extends Error {
  /**
   * @param {object} params
   * @param {number} params.status
   * @param {string} params.title
   * @param {string | null} [params.detail]
   * @param {string | null} [params.code]
   * @param {string | null} [params.correlationId]
   * @param {Array<{ field: string; message: string }>} [params.fieldErrors]
   * @param {number | null} [params.retryAfterSeconds]
   */
  constructor({
    status,
    title,
    detail,
    code,
    correlationId,
    fieldErrors,
    retryAfterSeconds,
  }) {
    super(detail || title);
    this.name = "ApiError";
    this.status = status;
    this.title = title;
    this.detail = detail ?? null;
    this.code = code ?? null;
    this.correlationId = correlationId ?? null;
    this.fieldErrors = fieldErrors ?? [];
    this.retryAfterSeconds = retryAfterSeconds ?? null;
  }
}

export class NetworkError extends Error {
  constructor(cause, isTimeout = false) {
    super(isTimeout ? "Request timed out" : "Network error");
    this.name = "NetworkError";
    this.cause = cause;
    this.isTimeout = Boolean(isTimeout);
  }
}

function parseRetryAfter(headerValue) {
  if (!headerValue) return null;
  const seconds = Number.parseInt(headerValue, 10);
  return Number.isFinite(seconds) && seconds > 0 ? seconds : null;
}

/**
 * Parse a non-OK Response into an ApiError.
 *
 * @param {Response} response
 * @returns {Promise<ApiError>}
 */
export async function parseApiError(response) {
  const contentType = response.headers.get("Content-Type") ?? "";
  const correlationId =
    response.headers.get("X-Correlation-Id") ??
    response.headers.get("X-Request-Id") ??
    null;
  const retryAfterSeconds = parseRetryAfter(
    response.headers.get("Retry-After")
  );

  if (
    contentType.includes("application/problem+json") ||
    contentType.includes("application/json")
  ) {
    try {
      const body = await response.json();
      return new ApiError({
        status: response.status,
        title: body.title ?? httpStatusTitle(response.status),
        detail: body.detail ?? null,
        code: body.code ?? null,
        correlationId: body.correlationId ?? correlationId,
        fieldErrors: Array.isArray(body.fieldErrors) ? body.fieldErrors : [],
        retryAfterSeconds,
      });
    } catch {
      // Body parse failed; fall through to generic status error.
    }
  }

  return new ApiError({
    status: response.status,
    title: httpStatusTitle(response.status),
    correlationId,
    retryAfterSeconds,
  });
}

export function wrapFetchError(error) {
  if (error instanceof ApiError || error instanceof NetworkError) {
    return error;
  }
  const isTimeout =
    error &&
    typeof error === "object" &&
    "name" in error &&
    error.name === "AbortError";
  return new NetworkError(error, isTimeout);
}

function httpStatusTitle(status) {
  const titles = {
    400: "Bad Request",
    401: "Unauthorized",
    403: "Forbidden",
    404: "Not Found",
    409: "Conflict",
    410: "Gone",
    422: "Unprocessable Entity",
    429: "Too Many Requests",
    500: "Internal Server Error",
    502: "Bad Gateway",
    503: "Service Unavailable",
  };
  return titles[status] ?? `Error ${status}`;
}
