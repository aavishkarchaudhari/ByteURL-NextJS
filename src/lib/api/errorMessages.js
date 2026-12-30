import { ApiError, NetworkError } from "./problem";

/** @type {Record<string, string>} */
const ERROR_CODE_MESSAGES = {
  AUTH_INVALID_CREDENTIALS: "Email or password is incorrect.",
  AUTH_UNAUTHENTICATED: "Please log in to continue.",
  AUTH_FORBIDDEN: "You do not have permission to perform this action.",
  AUTH_REFRESH_TOKEN_INVALID: "Your session has expired. Please log in again.",
  AUTH_RESET_TOKEN_INVALID:
    "This reset link is invalid or has expired. Please request a new one.",
  AUTH_RATE_LIMITED: "Too many attempts. Please wait a moment and try again.",
  PASSWORD_INVALID: "Password must be between 10 and 128 characters.",

  LINK_NOT_FOUND: "This short link was not found.",
  LINK_OWNER_NOT_FOUND: "Your account could not be found. Please log in again.",
  LINK_LIMIT_REACHED:
    "You have reached the limit of 100 links for your account.",
  LINK_URL_INVALID:
    "Destination URL must be a valid public http:// or https:// web address.",
  LINK_FIELD_INVALID: "Please check the highlighted link fields and try again.",
  LINK_PAGE_INVALID: "The requested page number is invalid.",
  LINK_PAGE_SIZE_INVALID: "Page size must be between 1 and 50.",
  LINK_SORT_INVALID: "The selected sort option is not supported.",

  ANALYTICS_DATE_RANGE_INVALID:
    "The start date must be on or before the end date.",
  ANALYTICS_DATE_RANGE_TOO_LARGE:
    "Analytics history range cannot exceed 366 days.",
  ANALYTICS_LIMIT_INVALID: "Analytics event limit must be between 1 and 100.",

  REQUEST_VALIDATION_FAILED: "Please check the highlighted fields and try again.",
  MALFORMED_JSON: "The request payload was invalid. Please try again.",
  ROUTE_NOT_FOUND: "The requested resource was not found.",
  INTERNAL_ERROR:
    "Something went wrong on our end. Please try again in a moment.",
  SERVICE_UNAVAILABLE:
    "The service is temporarily unavailable. Please try again shortly.",
};

/**
 * Returns a support reference ID only for unexpected/server-side errors (5xx or unmapped failures),
 * hiding internal trace UUIDs from routine 4xx user errors (e.g., invalid credentials, validation, rate limits).
 *
 * @param {unknown} error
 * @returns {string | null}
 */
export function getUserFacingReferenceId(error) {
  if (!error || typeof error !== "object") return null;
  const correlationId = error.correlationId;
  if (typeof correlationId !== "string" || !correlationId.trim()) return null;

  const status = typeof error.status === "number" ? error.status : null;
  const code = error.code ?? null;

  if (
    (status !== null && status >= 500) ||
    code === "INTERNAL_ERROR" ||
    code === "SERVICE_UNAVAILABLE" ||
    (status === null && !code)
  ) {
    return correlationId;
  }

  return null;
}

/**
 * Returns a user-facing error message.
 * Accepts either `(errorObject)` or `(code, correlationId)`.
 *
 * @param {string | Error | ApiError | NetworkError | null} errorOrCode
 * @param {string | null} [correlationId]
 * @returns {string}
 */
export function getErrorMessage(errorOrCode, correlationId = null) {
  if (errorOrCode instanceof NetworkError) {
    return errorOrCode.isTimeout
      ? "The server took too long to respond (it may be waking up). Please try again."
      : "Could not connect to the ByteURL server. Check your connection and try again.";
  }

  let code = null;
  let corrId = correlationId;
  let detail = null;
  let retryAfter = null;
  let status = null;

  if (errorOrCode instanceof ApiError) {
    code = errorOrCode.code;
    corrId = errorOrCode.correlationId ?? correlationId;
    detail = errorOrCode.detail;
    retryAfter = errorOrCode.retryAfterSeconds;
    status = errorOrCode.status;
  } else if (errorOrCode && typeof errorOrCode === "object") {
    code = errorOrCode.code ?? null;
    corrId = errorOrCode.correlationId ?? correlationId;
    detail = errorOrCode.detail ?? errorOrCode.message ?? null;
    retryAfter = errorOrCode.retryAfterSeconds ?? null;
    status = typeof errorOrCode.status === "number" ? errorOrCode.status : null;
  } else if (typeof errorOrCode === "string") {
    code = errorOrCode;
  }

  if (code === "AUTH_RATE_LIMITED" && retryAfter) {
    return `Too many attempts. Please wait ${retryAfter} seconds and try again.`;
  }

  if (code && ERROR_CODE_MESSAGES[code]) {
    return ERROR_CODE_MESSAGES[code];
  }

  if (detail && typeof detail === "string" && detail.trim()) {
    return detail;
  }

  if (corrId && (status === null || status >= 500)) {
    return `An unexpected error occurred (ref: ${corrId}).`;
  }

  return "An unexpected error occurred. Please try again.";
}
