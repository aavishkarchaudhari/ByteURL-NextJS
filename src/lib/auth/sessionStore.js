const SESSION_STORAGE_KEY = "byteurl.session.v1";

/** @type {{ accessToken: string; refreshToken: string; expiresAt: number; user: { id: string; email: string; status: string; created_at?: string } | null } | null} */
let memorySession = null;
let initializedFromStorage = false;
const listeners = new Set();

function notifyListeners() {
  for (const listener of listeners) {
    try {
      listener(memorySession);
    } catch {
      // Ignore individual subscriber errors.
    }
  }
}

function readStorage() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed.accessToken !== "string" ||
      typeof parsed.refreshToken !== "string"
    ) {
      return null;
    }
    return {
      accessToken: parsed.accessToken,
      refreshToken: parsed.refreshToken,
      expiresAt: Number(parsed.expiresAt) || 0,
      user: parsed.user ?? null,
    };
  } catch {
    return null;
  }
}

function writeStorage(session) {
  if (typeof window === "undefined") return;
  try {
    if (!session) {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    } else {
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    }
  } catch {
    // Storage may be unavailable in restricted contexts; in-memory session still works.
  }
}

export function getStoredSession() {
  if (typeof window !== "undefined" && !initializedFromStorage) {
    memorySession = readStorage();
    initializedFromStorage = true;
  }
  return memorySession;
}

export function setStoredSession(session) {
  initializedFromStorage = true;
  memorySession = session
    ? {
        accessToken: session.accessToken,
        refreshToken: session.refreshToken,
        expiresAt: Number(session.expiresAt) || 0,
        user: session.user ?? memorySession?.user ?? null,
      }
    : null;
  writeStorage(memorySession);
  notifyListeners();
  return memorySession;
}

export function updateStoredUser(user) {
  const current = getStoredSession();
  if (!current) return null;
  return setStoredSession({ ...current, user });
}

export function clearStoredSession() {
  initializedFromStorage = true;
  memorySession = null;
  writeStorage(null);
  notifyListeners();
}

export function subscribeSession(listener) {
  listeners.add(listener);

  let handleStorage;
  if (typeof window !== "undefined") {
    handleStorage = (event) => {
      if (event.key !== SESSION_STORAGE_KEY) return;
      memorySession = readStorage();
      initializedFromStorage = true;
      notifyListeners();
    };
    window.addEventListener("storage", handleStorage);
  }

  return () => {
    listeners.delete(listener);
    if (handleStorage && typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}
