export function validateUrl(input) {
  if (typeof input !== "string") {
    return { ok: false, message: "Paste a link to get started." };
  }

  const trimmed = input.trim();

  if (trimmed.length === 0) {
    return { ok: false, message: "Paste a link to get started." };
  }

  if (trimmed.length > 2048) {
    return {
      ok: false,
      message: "Destination link cannot exceed 2048 characters.",
    };
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      ok: false,
      message: "Enter a full link that starts with http:// or https://",
    };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return {
      ok: false,
      message: "Enter a full link that starts with http:// or https://",
    };
  }

  return { ok: true, url: parsed.toString() };
}

