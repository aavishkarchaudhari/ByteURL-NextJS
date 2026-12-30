import { siteConfig } from "@/config/site";
import { apiFetch, ApiError, NetworkError } from "../api/client-exports";
import {
  clearStoredSession,
  getStoredSession,
  setStoredSession,
  updateStoredUser,
} from "./sessionStore";

const IS_MOCK = siteConfig.api.mode === "mock";

async function getMockAdapter() {
  if (!IS_MOCK) {
    throw new Error("Mock adapter is not available in live mode.");
  }
  return import("./mockAuthAdapter");
}

function saveTokenResponse(data, user = null) {
  const expiresInMs = (Number(data?.expiresIn) || 900) * 1000;
  return setStoredSession({
    accessToken: data.accessToken,
    refreshToken: data.refreshToken,
    expiresAt: Date.now() + expiresInMs,
    user,
  });
}

export async function fetchCurrentUser() {
  if (IS_MOCK) {
    const adapter = await getMockAdapter();
    const session = await adapter.mockGetSession();
    const user = session?.user ?? getStoredSession()?.user ?? null;
    if (user) {
      updateStoredUser(user);
    }
    return user;
  }

  const user = await apiFetch("/api/v1/me", { method: "GET", auth: true });
  updateStoredUser(user);
  return user;
}

/**
 * Log in with email and password, store JWT + refresh tokens, and hydrate /api/v1/me.
 *
 * @param {{ email: string; password: string }} credentials
 */
export async function login({ email, password }) {
  if (IS_MOCK) {
    const adapter = await getMockAdapter();
    const result = await adapter.mockLogin({ email, password });
    return setStoredSession({
      accessToken: result.accessToken || "mock-access-token",
      refreshToken: "mock-refresh-token",
      expiresAt: Date.now() + 900_000,
      user: result.session?.user ?? {
        id: "mock-user-id",
        email: email.trim(),
        status: "ACTIVE",
      },
    });
  }

  const tokens = await apiFetch("/api/v1/auth/login", {
    method: "POST",
    body: {
      email: email.trim(),
      password,
    },
  });

  saveTokenResponse(tokens);

  try {
    const user = await fetchCurrentUser();
    return { ...getStoredSession(), user };
  } catch (error) {
    // Tokens succeeded even if /me transiently failed; keep session or fallback user.
    const fallbackUser = { id: null, email: email.trim(), status: "ACTIVE" };
    updateStoredUser(fallbackUser);
    if (error?.status === 401) {
      clearStoredSession();
      throw error;
    }
    return { ...getStoredSession(), user: fallbackUser };
  }
}

/**
 * Register a new account (activates immediately on the backend) and log in.
 *
 * @param {{ email: string; password: string }} data
 */
export async function signup({ email, password }) {
  if (IS_MOCK) {
    const adapter = await getMockAdapter();
    await adapter.mockSignup({
      name: email.split("@")[0],
      email,
      password,
    });
    return login({ email, password });
  }

  const normalizedEmail = email.trim();
  await apiFetch("/api/v1/auth/register", {
    method: "POST",
    body: {
      email: normalizedEmail,
      password,
    },
  });

  try {
    return await login({ email: normalizedEmail, password });
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      err.isExistingAccountConflict = true;
    }
    throw err;
  }
}

/**
 * Request a password-reset email. Always returns generic acceptance if request is valid.
 *
 * @param {{ email: string }} data
 */
export async function requestPasswordReset({ email }) {
  if (IS_MOCK) {
    const adapter = await getMockAdapter();
    await adapter.mockRequestPasswordReset({ email });
    return;
  }

  await apiFetch("/api/v1/auth/forgot-password", {
    method: "POST",
    body: { email: email.trim() },
  });
}

/**
 * Reset password with the emailed reset token.
 *
 * @param {{ token: string; newPassword: string }} data
 */
export async function resetPassword({ token, newPassword }) {
  if (IS_MOCK) {
    const adapter = await getMockAdapter();
    await adapter.mockResetPassword({ token, newPassword });
    return;
  }

  await apiFetch("/api/v1/auth/reset-password", {
    method: "POST",
    body: { token, newPassword },
  });
}

/**
 * Revoke the current refresh token family and clear local session state.
 */
export async function logout() {
  if (IS_MOCK) {
    const adapter = await getMockAdapter();
    await adapter.mockLogout();
    clearStoredSession();
    return;
  }

  const session = getStoredSession();
  try {
    if (session?.refreshToken) {
      await apiFetch("/api/v1/auth/logout", {
        method: "POST",
        body: { refreshToken: session.refreshToken },
        timeout: 8_000,
      });
    }
  } catch {
    // Clear client session even if server revoke request fails or times out.
  } finally {
    clearStoredSession();
  }
}

/**
 * Revoke all refresh tokens across all devices for the authenticated user.
 */
export async function logoutAll() {
  if (IS_MOCK) {
    const adapter = await getMockAdapter();
    await adapter.mockLogout();
    clearStoredSession();
    return;
  }

  try {
    await apiFetch("/api/v1/auth/logout-all", {
      method: "POST",
      auth: true,
    });
  } finally {
    clearStoredSession();
  }
}

export async function getSession() {
  if (IS_MOCK) {
    const adapter = await getMockAdapter();
    return adapter.mockGetSession();
  }
  return getStoredSession();
}

export { ApiError, NetworkError };
