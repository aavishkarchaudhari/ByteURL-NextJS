import { siteConfig } from "@/config/site";

const SHORT_CODE_PATTERN = /^[A-Za-z0-9_-]{3,32}$/;
const UPSTREAM_TIMEOUT_MS = 45_000;

function isMediaType(mediaType, type, subtypes) {
  const [rawMain] = mediaType.split(";");
  const [rawType, rawSubtype] = rawMain.trim().toLowerCase().split("/");
  return rawType === type && subtypes.includes(rawSubtype);
}

function getQuality(mediaType) {
  const parts = mediaType.split(";").slice(1);
  for (const part of parts) {
    const [key, value] = part.trim().split("=");
    if (key && key.toLowerCase() === "q" && value !== undefined) {
      const parsed = Number.parseFloat(value);
      return Number.isNaN(parsed) ? 1 : parsed;
    }
  }
  return 1;
}

function prefersHtml(acceptHeader) {
  if (!acceptHeader || !acceptHeader.trim()) return false;
  const accepted = acceptHeader.split(",").map((item) => item.trim()).filter(Boolean);

  let htmlQuality = -1;
  let htmlIndex = Number.POSITIVE_INFINITY;
  let jsonQuality = -1;
  let jsonIndex = Number.POSITIVE_INFINITY;

  accepted.forEach((entry, index) => {
    const quality = getQuality(entry);
    if (quality <= 0) return;

    if (
      isMediaType(entry, "text", ["html"]) ||
      isMediaType(entry, "application", ["xhtml+xml"])
    ) {
      if (quality > htmlQuality) {
        htmlQuality = quality;
        htmlIndex = index;
      }
    } else if (isMediaType(entry, "application", ["json", "problem+json"])) {
      if (quality > jsonQuality) {
        jsonQuality = quality;
        jsonIndex = index;
      }
    }
  });

  if (htmlQuality < 0) return false;
  if (jsonQuality < 0) return true;
  if (htmlQuality > jsonQuality) return true;
  return htmlQuality === jsonQuality && htmlIndex < jsonIndex;
}

function renderStatusHtml({ status, badge, title, message }) {
  const brandName = siteConfig.brand.name;
  const homePath = siteConfig.routes.home;

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>${status} - ${title} | ${brandName}</title>
  <style>
    :root { color-scheme: light; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      background: #F5EFE6;
      color: #242424;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }
    .card {
      width: 100%;
      max-width: 440px;
      background: rgba(250, 246, 239, 0.92);
      border: 1px solid #E3DAD1;
      border-radius: 20px;
      padding: 36px 32px;
      text-align: center;
      box-shadow: 0 20px 40px -16px rgba(36, 36, 36, 0.1);
    }
    .badge {
      display: inline-block;
      margin-bottom: 16px;
      padding: 5px 12px;
      border-radius: 9999px;
      background: rgba(209, 118, 44, 0.1);
      color: #9A4F18;
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 0.06em;
      text-transform: uppercase;
    }
    h1 {
      margin: 0;
      font-size: 28px;
      line-height: 1.2;
      font-weight: 600;
      letter-spacing: -0.02em;
    }
    p {
      margin: 12px 0 0;
      font-size: 14px;
      line-height: 1.65;
      color: #5E5E5E;
    }
    .cta {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 44px;
      margin-top: 24px;
      padding: 0 24px;
      border-radius: 12px;
      background: #242424;
      color: #F5EFE6;
      font-size: 14px;
      font-weight: 500;
      text-decoration: none;
    }
    .cta:hover { background: #3F4224; }
  </style>
</head>
<body>
  <main class="card">
    <div class="badge">${badge}</div>
    <h1>${title}</h1>
    <p>${message}</p>
    <a class="cta" href="${homePath}">Return to ${brandName}</a>
  </main>
</body>
</html>`;
}

function buildErrorResponse({
  request,
  status,
  code,
  title,
  detail,
  htmlBadge,
  htmlTitle,
  htmlMessage,
  correlationId,
  upstreamJson,
}) {
  const isHead = request.method === "HEAD";
  const headers = new Headers({
    "Cache-Control": "no-store",
    "X-Robots-Tag": "noindex, nofollow",
  });
  if (correlationId) {
    headers.set("X-Correlation-Id", correlationId);
  }

  if (prefersHtml(request.headers.get("accept"))) {
    headers.set("Content-Type", "text/html; charset=utf-8");
    const body = isHead
      ? null
      : renderStatusHtml({
          status,
          badge: htmlBadge,
          title: htmlTitle,
          message: htmlMessage,
        });
    return new Response(body, { status, headers });
  }

  headers.set("Content-Type", "application/problem+json");
  if (isHead) {
    return new Response(null, { status, headers });
  }

  const problem = upstreamJson ?? {
    type: "about:blank",
    title,
    status,
    detail,
    instance: request.nextUrl.pathname,
    code,
    ...(correlationId ? { correlationId } : {}),
  };
  return new Response(JSON.stringify(problem), { status, headers });
}

function buildForwardHeaders(request) {
  const headers = new Headers({
    Accept: "application/problem+json, application/json;q=0.9, */*;q=0.1",
  });

  const userAgent = request.headers.get("user-agent");
  if (userAgent) {
    headers.set("User-Agent", userAgent);
  }

  const referer = request.headers.get("referer");
  if (referer) {
    headers.set("Referer", referer);
  }

  const forwardedFor = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");
  const connectingIp = request.headers.get("cf-connecting-ip");

  if (forwardedFor) {
    headers.set("X-Forwarded-For", forwardedFor);
  } else if (realIp) {
    headers.set("X-Forwarded-For", realIp);
  } else if (connectingIp) {
    headers.set("X-Forwarded-For", connectingIp);
  }

  if (realIp) {
    headers.set("X-Real-IP", realIp);
  }

  const correlationId = request.headers.get("x-correlation-id");
  if (correlationId) {
    headers.set("X-Correlation-Id", correlationId);
  }

  return headers;
}

async function handleRedirect(request, { params }) {
  const { code } = await params;

  if (!code || !SHORT_CODE_PATTERN.test(code)) {
    return buildErrorResponse({
      request,
      status: 404,
      code: "LINK_NOT_FOUND",
      title: "Not Found",
      detail: "Short link was not found.",
      htmlBadge: "404 Error",
      htmlTitle: "Link not found",
      htmlMessage:
        "This short link does not exist, has been disabled, or is no longer available.",
    });
  }

  if (siteConfig.api.mode === "mock") {
    return buildErrorResponse({
      request,
      status: 404,
      code: "LINK_NOT_FOUND",
      title: "Not Found",
      detail: "Short links are not redirected in mock mode.",
      htmlBadge: "Mock Mode",
      htmlTitle: "Redirect unavailable",
      htmlMessage:
        "Short link redirects require the live backend and are not resolved in mock mode.",
    });
  }

  const apiBase = (siteConfig.api.baseUrl || "").replace(/\/+$/, "");
  if (!apiBase) {
    return buildErrorResponse({
      request,
      status: 503,
      code: "SERVICE_UNAVAILABLE",
      title: "Service Unavailable",
      detail: "Redirect service is not configured.",
      htmlBadge: "503 Error",
      htmlTitle: "Service unavailable",
      htmlMessage:
        "The redirect service is temporarily unavailable. Please try again shortly.",
    });
  }

  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

  let upstream;
  try {
    upstream = await fetch(`${apiBase}/${encodeURIComponent(code)}`, {
      method: request.method,
      headers: buildForwardHeaders(request),
      redirect: "manual",
      cache: "no-store",
      signal: controller.signal,
    });
  } catch (error) {
    const isTimeout = error?.name === "AbortError";
    return buildErrorResponse({
      request,
      status: isTimeout ? 504 : 502,
      code: isTimeout ? "GATEWAY_TIMEOUT" : "BAD_GATEWAY",
      title: isTimeout ? "Gateway Timeout" : "Bad Gateway",
      detail: isTimeout
        ? "Timed out waiting for redirect service."
        : "Unable to reach redirect service.",
      htmlBadge: isTimeout ? "504 Error" : "502 Error",
      htmlTitle: "Unable to resolve link",
      htmlMessage:
        "We could not resolve this short link right now. Please try again in a moment.",
    });
  } finally {
    clearTimeout(timerId);
  }

  const correlationId = upstream.headers.get("x-correlation-id");
  const location = upstream.headers.get("location");

  if (
    upstream.status >= 300 &&
    upstream.status < 400 &&
    location
  ) {
    const headers = new Headers({
      Location: location,
      "Cache-Control": "no-store",
    });
    if (correlationId) {
      headers.set("X-Correlation-Id", correlationId);
    }
    return new Response(null, { status: upstream.status, headers });
  }

  let upstreamJson = null;
  const contentType = upstream.headers.get("content-type") ?? "";
  if (request.method !== "HEAD" && contentType.includes("json")) {
    try {
      const text = await upstream.text();
      upstreamJson = text ? JSON.parse(text) : null;
    } catch {
      upstreamJson = null;
    }
  }

  if (upstream.status === 410) {
    return buildErrorResponse({
      request,
      status: 410,
      code: "LINK_EXPIRED",
      title: "Gone",
      detail: "Short link has expired.",
      htmlBadge: "410 Expired",
      htmlTitle: "Link expired",
      htmlMessage: "This short link has expired and is no longer active.",
      correlationId,
      upstreamJson,
    });
  }

  if (upstream.status === 404) {
    return buildErrorResponse({
      request,
      status: 404,
      code: "LINK_NOT_FOUND",
      title: "Not Found",
      detail: "Short link was not found.",
      htmlBadge: "404 Error",
      htmlTitle: "Link not found",
      htmlMessage:
        "This short link does not exist, has been disabled, or is no longer available.",
      correlationId,
      upstreamJson,
    });
  }

  const status = upstream.status >= 400 ? upstream.status : 502;
  return buildErrorResponse({
    request,
    status,
    code: upstreamJson?.code || "REDIRECT_FAILED",
    title: upstreamJson?.title || "Redirect Error",
    detail: upstreamJson?.detail || "Unable to resolve short link.",
    htmlBadge: `${status} Error`,
    htmlTitle: "Unable to resolve link",
    htmlMessage:
      "We could not resolve this short link right now. Please try again in a moment.",
    correlationId,
    upstreamJson,
  });
}

export async function GET(request, context) {
  return handleRedirect(request, context);
}

export async function HEAD(request, context) {
  return handleRedirect(request, context);
}
