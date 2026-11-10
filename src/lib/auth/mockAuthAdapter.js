/**
 * Mock auth adapter - used ONLY when NEXT_PUBLIC_API_MODE=mock.
 *
 * This module simulates the auth backend with configurable outcomes via
 * magic test email addresses. It must never be imported in production builds;
 * the authService guards the import with a runtime mode check.
 *
 * Magic test emails (all on the example.test TLD, reserved by RFC 2606):
 *   fail-credentials@example.test  -> AUTH_INVALID_CREDENTIALS (401)
 *   fail-validation@example.test   -> VALIDATION_ERROR with fieldErrors (422)
 *   fail-ratelimit@example.test    -> AUTH_RATE_LIMITED (429)
 *   fail-server@example.test       -> INTERNAL_ERROR (500)
 *   Any other email                -> success
 *
 * NOTE: Passwords are never logged or included in error messages.
 */

import { ApiError, NetworkError } from "../api/problem";

/** Simulated network round-trip delay in milliseconds. */
const MOCK_DELAY_MS = 800;
let mockSession = null;

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Resolve the mock outcome for a given email.
 * @param {string} email
 * @returns {{ type: "success" } | { type: "error", error: ApiError | NetworkError }}
 */
function resolveOutcome(email) {
  switch (email.toLowerCase()) {
    case "fail-credentials@example.test":
      return {
        type: "error",
        error: new ApiError({
          status: 401,
          title: "Unauthorized",
          code: "AUTH_INVALID_CREDENTIALS",
          correlationId: "mock-corr-0001",
        }),
      };

    case "fail-validation@example.test":
      return {
        type: "error",
        error: new ApiError({
          status: 422,
          title: "Unprocessable Entity",
          code: "VALIDATION_ERROR",
          correlationId: "mock-corr-0002",
          fieldErrors: [
            { field: "email", message: "Email format is not accepted." },
          ],
        }),
      };

    case "fail-ratelimit@example.test":
      return {
        type: "error",
        error: new ApiError({
          status: 429,
          title: "Too Many Requests",
          code: "AUTH_RATE_LIMITED",
          correlationId: "mock-corr-0003",
        }),
      };

    case "fail-server@example.test":
      return {
        type: "error",
        error: new ApiError({
          status: 500,
          title: "Internal Server Error",
          code: "INTERNAL_ERROR",
          correlationId: "mock-corr-0004",
        }),
      };

    case "taken@example.test":
      return {
        type: "error",
        error: new ApiError({
          status: 409,
          title: "Conflict",
          code: "SIGNUP_EMAIL_TAKEN",
          correlationId: "mock-corr-0008",
          fieldErrors: [
            { field: "email", message: "This email is already registered." },
          ],
        }),
      };

    default:
      return { type: "success" };
  }
}

/**
 * Simulated login.
 * @param {{ email: string; password: string }} credentials
 * @returns {Promise<{ accessToken: string }>}
 */
export async function mockLogin({ email }) {
  await delay(MOCK_DELAY_MS);
  const outcome = resolveOutcome(email);
  if (outcome.type === "error") throw outcome.error;
  mockSession = {
    user: {
      id: "mock-user-id",
      name: email.split("@")[0] || "Mock user",
      email,
    },
  };
  return { accessToken: "mock-access-token", session: mockSession };
}

export async function mockGetSession() {
  return mockSession;
}

export async function mockLogout() {
  mockSession = null;
}

/**
 * Simulated signup.
 * @param {{ name: string; email: string; password: string }} data
 * @returns {Promise<{ userId: string }>}
 */
export async function mockSignup({ email }) {
  await delay(MOCK_DELAY_MS);
  const outcome = resolveOutcome(email);
  if (outcome.type === "error") throw outcome.error;
  return { userId: "mock-user-id" };
}

/**
 * Simulated forgot-password request.
 * Always returns success regardless of email to avoid account enumeration.
 * @param {{ email: string }} data
 * @returns {Promise<void>}
 */
export async function mockRequestPasswordReset({ email }) {
  await delay(MOCK_DELAY_MS);
  // rate-limit and server error magic emails
  if (email.toLowerCase() === "fail-ratelimit@example.test") {
    throw new ApiError({
      status: 429,
      title: "Too Many Requests",
      code: "AUTH_RATE_LIMITED",
      correlationId: "mock-corr-0005",
    });
  }
  if (email.toLowerCase() === "fail-server@example.test") {
    throw new ApiError({
      status: 500,
      title: "Internal Server Error",
      code: "INTERNAL_ERROR",
      correlationId: "mock-corr-0004",
    });
  }
  // All other emails: silent success (no account enumeration).
}

/**
 * Simulated reset-password.
 * @param {{ token: string; newPassword: string }} data
 * @returns {Promise<void>}
 */
export async function mockResetPassword({ token }) {
  await delay(MOCK_DELAY_MS);
  if (token === "invalid-token") {
    throw new ApiError({
      status: 400,
      title: "Bad Request",
      code: "RESET_TOKEN_INVALID",
      correlationId: "mock-corr-0006",
    });
  }
  if (token === "expired-token") {
    throw new ApiError({
      status: 400,
      title: "Bad Request",
      code: "RESET_TOKEN_EXPIRED",
      correlationId: "mock-corr-0007",
    });
  }
  // Any other token: success.
}

/**
 * Simulated profile update.
 * @param {{ name: string }} data
 * @returns {Promise<{ user: { id: string; name: string; email: string } }>}
 */
export async function mockUpdateProfile({ name }) {
  await delay(MOCK_DELAY_MS);
  if (name === "fail-validation") {
    throw new ApiError({
      status: 422,
      title: "Unprocessable Entity",
      code: "VALIDATION_ERROR",
      correlationId: "mock-auth-0010",
      fieldErrors: [{ field: "name", message: "Name format is not accepted." }],
    });
  }
  if (name === "fail-server") {
    throw new ApiError({
      status: 500,
      title: "Internal Server Error",
      code: "INTERNAL_ERROR",
      correlationId: "mock-auth-0011",
    });
  }
  if (!mockSession) {
    mockSession = {
      user: {
        id: "mock-user-id",
        name,
        email: "mock.user@example.test",
      },
    };
  } else {
    mockSession = {
      ...mockSession,
      user: {
        ...mockSession.user,
        name,
      },
    };
  }
  return mockSession;
}

/**
 * Simulated change password.
 * @param {{ currentPassword: string; newPassword: string }} data
 * @returns {Promise<void>}
 */
export async function mockChangePassword({ currentPassword, newPassword }) {
  await delay(MOCK_DELAY_MS);
  if (currentPassword === "wrong-password") {
    throw new ApiError({
      status: 401,
      title: "Unauthorized",
      code: "AUTH_INVALID_CREDENTIALS",
      correlationId: "mock-auth-0012",
      fieldErrors: [
        { field: "currentPassword", message: "Current password is incorrect." },
      ],
    });
  }
  if (currentPassword === "fail-server" || newPassword === "fail-server") {
    throw new ApiError({
      status: 500,
      title: "Internal Server Error",
      code: "INTERNAL_ERROR",
      correlationId: "mock-auth-0013",
    });
  }
}
