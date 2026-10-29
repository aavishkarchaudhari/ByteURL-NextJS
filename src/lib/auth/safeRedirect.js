export function getSafeRedirect(target, fallback = "/app") {
  if (typeof target !== "string") return fallback;
  const raw = target.trim();
  if (raw.length === 0) return fallback;

  // Must start with a single "/", cannot start with "//" or "/\"
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) {
    return fallback;
  }

  // Must not contain a backslash
  if (raw.includes("\\")) {
    return fallback;
  }

  try {
    const decoded = decodeURIComponent(raw);
    const firstSlashIndex = decoded.indexOf("/");
    if (firstSlashIndex === -1) {
      return fallback;
    }

    const colonIndex = decoded.indexOf(":");
    if (colonIndex !== -1 && colonIndex < firstSlashIndex) {
      return fallback;
    }

    if (
      !decoded.startsWith("/") ||
      decoded.startsWith("//") ||
      decoded.startsWith("/\\") ||
      decoded.includes("\\")
    ) {
      return fallback;
    }

    // Ensure it remains relative and on the same origin
    const dummyOrigin = "http://localhost";
    const parsed = new URL(decoded, dummyOrigin);
    if (parsed.origin !== dummyOrigin) {
      return fallback;
    }

    return raw;
  } catch {
    return fallback;
  }
}
