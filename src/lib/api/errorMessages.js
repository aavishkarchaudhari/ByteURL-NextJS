/**
 * Maps machine-readable error codes from the API to friendly copy.
 *
 * NOTE: All codes listed here are PLACEHOLDERS until the backend
 * publishes its stable error code list via OpenAPI spec.
 * (Assumed, to be replaced by the OpenAPI spec.)
 *
 * Unknown codes fall back to a generic message that includes the
 * correlation ID so users can quote it to support.
 */

/** @type {Record<string, string>} */
const ERROR_CODE_MESSAGES = {
  // Auth - assumed, to be replaced by the OpenAPI spec.
  AUTH_INVALID_CREDENTIALS: "Incorrect email or password.",
  AUTH_EMAIL_NOT_VERIFIED: "Please verify your email before logging in.",
  AUTH_ACCOUNT_LOCKED:
    "Your account has been locked. Please contact support.",
  AUTH_TOKEN_EXPIRED: "Your session has expired. Please log in again.",
  AUTH_TOKEN_INVALID: "Invalid or expired link. Please request a new one.",
  AUTH_RATE_LIMITED:
    "Too many attempts. Please wait a moment before trying again.",

  // Signup - assumed, to be replaced by the OpenAPI spec.
  SIGNUP_EMAIL_TAKEN:
    "An account with this email already exists. Try logging in.",
  SIGNUP_WEAK_PASSWORD:
    "Your password does not meet the minimum requirements.",
  SIGNUP_INVALID_NAME: "Please enter a valid name.",

  // Password reset - assumed, to be replaced by the OpenAPI spec.
  RESET_TOKEN_EXPIRED:
    "This reset link has expired. Please request a new one.",
  RESET_TOKEN_INVALID: "This reset link is not valid. Please request a new one.",
  RESET_PASSWORD_REUSE:
    "Please choose a password that is different from your current one.",

  // General - assumed, to be replaced by the OpenAPI spec.
  VALIDATION_ERROR: "Please check the highlighted fields and try again.",
  NOT_FOUND: "The requested resource was not found.",
  FORBIDDEN: "You do not have permission to perform this action.",
  INTERNAL_ERROR:
    "Something went wrong on our end. Please try again in a moment.",
  SERVICE_UNAVAILABLE:
    "The service is temporarily unavailable. Please try again shortly.",
};

/**
 * Returns a friendly message for a given error code.
 * If the code is unknown, returns a generic message that includes the
 * correlation ID (if provided) so users can quote it to support.
 *
 * @param {string | null} code - Machine-readable error code.
 * @param {string | null} [correlationId] - Request correlation ID.
 * @returns {string}
 */
export function getErrorMessage(code, correlationId) {
  if (code && ERROR_CODE_MESSAGES[code]) {
    return ERROR_CODE_MESSAGES[code];
  }

  if (correlationId) {
    return `An unexpected error occurred (ref: ${correlationId}). Please quote this reference if you contact support.`;
  }

  return "An unexpected error occurred. Please try again.";
}
