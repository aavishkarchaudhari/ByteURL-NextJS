/**
 * RFC 9457 Problem Details parser.
 * Produces ApiError from valid problem+json responses,
 * and NetworkError for non-JSON or network failures.
 */

/**
 * Error thrown when the API returns a non-2xx response.
 * Shape matches RFC 9457 with ByteURL extensions.
 */
export class ApiError extends Error {
  /**
   * @param {object} params
   * @param {number} params.status - HTTP status code.
   * @param {string} params.title - Short, human-readable summary.
   * @param {string} [params.detail] - Human-readable explanation.
   * @param {string} [params.code] - Machine-readable error code (stable).
   * @param {string} [params.correlationId] - Request correlation ID for support.
   * @param {Array<{field: string, message: string}>} [params.fieldErrors] - Per-field validation errors.
   */
  constructor({ status, title, detail, code, correlationId, fieldErrors }) {
    super(title);
    this.name = "ApiError";
    this.status = status;
    this.title = title;
    this.detail = detail ?? null;
    this.code = code ?? null;
    this.correlationId = correlationId ?? null;
    this.fieldErrors = fieldErrors ?? [];
  }
}

/**
 * Error thrown for network-level failures (offline, DNS, timeout).
 * Distinguished from ApiError so callers can show a different message.
 */
export class NetworkError extends Error {
  constructor(cause) {
    super("Network error");
    this.name = "NetworkError";
    this.cause = cause;
  }
}

/**
 * Parse a non-OK Response into an ApiError.
 * Falls back gracefully when the body is not application/problem+json.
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
      });
    } catch {
      // Body parse failed; fall through to generic error below.
    }
  }

  return new ApiError({
    status: response.status,
    title: httpStatusTitle(response.status),
    correlationId,
  });
}

/**
 * Wrap an AbortError or TypeError (network failure) as a NetworkError,
 * or re-throw if it is already an ApiError.
 *
 * @param {unknown} error
 * @returns {ApiError | NetworkError}
 */
export function wrapFetchError(error) {
  if (error instanceof ApiError) return error;
  return new NetworkError(error);
}

/** Returns a short human title for common HTTP status codes. */
function httpStatusTitle(status) {
  const titles = {
    400: "Bad Request",
    401: "Unauthorized",
    403: "Forbidden",
    404: "Not Found",
    409: "Conflict",
    422: "Unprocessable Entity",
    429: "Too Many Requests",
    500: "Internal Server Error",
    502: "Bad Gateway",
    503: "Service Unavailable",
  };
  return titles[status] ?? `Error ${status}`;
}
