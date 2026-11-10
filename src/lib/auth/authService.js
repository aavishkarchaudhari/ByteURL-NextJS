/**
 * Auth service - the ONLY module pages and components call for auth actions.
 *
 * Token storage strategy is NOT decided. All token handling is isolated here
 * so that the decision can be made in one place without touching UI code.
 *
 * When NEXT_PUBLIC_API_MODE=mock, this module delegates to mockAuthAdapter.
 * When NEXT_PUBLIC_API_MODE=live, the apiFetch path is used (not yet implemented;
 * endpoint paths and request shapes are NOT final and must come from the OpenAPI spec).
 *
 * NOTE: The live adapter paths and request/response shapes are ASSUMED and
 * marked as "assumed, to be replaced by the OpenAPI spec" per Memory.md.
 */

import { siteConfig } from "@/config/site";
import { ApiError, NetworkError } from "../api/problem";

const IS_MOCK = siteConfig.api.mode === "mock";

/**
 * Lazy-load the mock adapter so it is tree-shakable in production builds.
 * The dynamic import is conditional on IS_MOCK so bundlers can eliminate
 * the mock module when the mode is not "mock".
 */
async function getMockAdapter() {
  if (!IS_MOCK) {
    throw new Error("Mock adapter is not available in live mode.");
  }
  return import("./mockAuthAdapter");
}

// ---------------------------------------------------------------------------
// Token storage (deferred)
// ---------------------------------------------------------------------------

/**
 * Store auth tokens.
 * TOKEN STORAGE IS NOT DECIDED.
 * This function is a no-op placeholder. Replace its body once the storage
 * strategy (httpOnly cookie, in-memory, etc.) is agreed upon.
 *
 * @param {{ accessToken: string }} _tokens
 */
function storeTokens(_tokens) {
  // Intentionally empty - storage strategy TBD.
}

/**
 * Clear stored auth tokens on logout or auth failure.
 * TOKEN STORAGE IS NOT DECIDED. Replace once strategy is agreed.
 */
function clearTokens() {
  // Intentionally empty - storage strategy TBD.
}

// ---------------------------------------------------------------------------
// Public auth methods
// ---------------------------------------------------------------------------

/**
 * Log in with email and password.
 *
 * @param {{ email: string; password: string }} credentials
 * @returns {Promise<void>}
 * @throws {ApiError | NetworkError}
 */
export async function login({ email, password }) {
  if (IS_MOCK) {
    const adapter = await getMockAdapter();
    const result = await adapter.mockLogin({ email, password });
    storeTokens(result);
    return result.session;
  }

  // Live path - NOT IMPLEMENTED. Endpoint path and request/response shapes
  // are assumed and must be replaced by the OpenAPI spec.
  throw new Error(
    "Live auth is not implemented yet. Set NEXT_PUBLIC_API_MODE=mock."
  );
}

/**
 * Sign up with name, email, and password.
 *
 * @param {{ name: string; email: string; password: string }} data
 * @returns {Promise<void>}
 * @throws {ApiError | NetworkError}
 */
export async function signup({ name, email, password }) {
  if (IS_MOCK) {
    const adapter = await getMockAdapter();
    await adapter.mockSignup({ name, email, password });
    return;
  }

  // Live path - NOT IMPLEMENTED.
  throw new Error(
    "Live auth is not implemented yet. Set NEXT_PUBLIC_API_MODE=mock."
  );
}

/**
 * Request a password-reset email.
 * Does NOT reveal whether the email exists in the system.
 *
 * @param {{ email: string }} data
 * @returns {Promise<void>}
 * @throws {ApiError | NetworkError}
 */
export async function requestPasswordReset({ email }) {
  if (IS_MOCK) {
    const adapter = await getMockAdapter();
    await adapter.mockRequestPasswordReset({ email });
    return;
  }

  // Live path - NOT IMPLEMENTED.
  throw new Error(
    "Live auth is not implemented yet. Set NEXT_PUBLIC_API_MODE=mock."
  );
}

/**
 * Complete a password reset using the token from the reset-password email.
 *
 * @param {{ token: string; newPassword: string }} data
 * @returns {Promise<void>}
 * @throws {ApiError | NetworkError}
 */
export async function resetPassword({ token, newPassword }) {
  if (IS_MOCK) {
    const adapter = await getMockAdapter();
    await adapter.mockResetPassword({ token, newPassword });
    return;
  }

  // Live path - NOT IMPLEMENTED.
  throw new Error(
    "Live auth is not implemented yet. Set NEXT_PUBLIC_API_MODE=mock."
  );
}

/**
 * Log out the current user.
 * Clears tokens from storage (storage strategy TBD).
 *
 * @returns {void}
 */
export function logout() {
  clearTokens();
  if (IS_MOCK) {
    return getMockAdapter().then((adapter) => adapter.mockLogout());
  }
  return Promise.resolve();
}

/**
 * Update the user display name in the session.
 *
 * @param {{ name: string }} data
 * @returns {Promise<{ user: { id: string; name: string; email: string } }>}
 * @throws {ApiError | NetworkError}
 */
export async function updateProfile({ name }) {
  if (IS_MOCK) {
    const adapter = await getMockAdapter();
    return adapter.mockUpdateProfile({ name });
  }

  // Live path - NOT IMPLEMENTED.
  throw new Error(
    "Live auth is not implemented yet. Set NEXT_PUBLIC_API_MODE=mock."
  );
}

/**
 * Change the user password.
 *
 * @param {{ currentPassword: string; newPassword: string }} data
 * @returns {Promise<void>}
 * @throws {ApiError | NetworkError}
 */
export async function changePassword({ currentPassword, newPassword }) {
  if (IS_MOCK) {
    const adapter = await getMockAdapter();
    return adapter.mockChangePassword({ currentPassword, newPassword });
  }

  // Live path - NOT IMPLEMENTED.
  throw new Error(
    "Live auth is not implemented yet. Set NEXT_PUBLIC_API_MODE=mock."
  );
}

/**
 * Get the session DTO used by protected routes and shell UI.
 * Session storage is still undecided, so live mode returns null until the
 * future storage adapter is implemented.
 */
export async function getSession() {
  if (IS_MOCK) {
    const adapter = await getMockAdapter();
    return adapter.mockGetSession();
  }
  return null;
}

export { ApiError, NetworkError };
