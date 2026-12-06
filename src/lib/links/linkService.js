import { siteConfig } from "@/config/site";
import { apiFetch } from "@/lib/api/client";
import { buildShortUrl } from "./shortUrl";

const IS_MOCK = siteConfig.api.mode === "mock";

async function mockCall(method, ...args) {
  const adapter = await import("./mockLinkAdapter");
  return adapter[method](...args);
}

function normalizeLink(raw) {
  if (!raw) return null;
  const code = raw.code ?? raw.alias ?? "";
  const destinationUrl = raw.destinationUrl ?? raw.destination ?? "";
  const rawStatus = String(raw.status ?? "ACTIVE").toUpperCase();
  const status = rawStatus === "DISABLED" || rawStatus === "ARCHIVED"
    ? "DISABLED"
    : "ACTIVE";
  const isExpired = Boolean(
    raw.expiresAt && new Date(raw.expiresAt).getTime() <= Date.now()
  );

  return {
    id: raw.id,
    code,
    alias: code,
    shortUrl: raw.shortUrl || buildShortUrl(code),
    destinationUrl,
    destination: destinationUrl,
    title: raw.title ?? "",
    status,
    isExpired,
    expiresAt: raw.expiresAt ?? null,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}

function mapSortParams(sort) {
  switch (sort) {
    case "oldest":
      return { sortBy: "createdAt", direction: "asc" };
    case "title":
      return { sortBy: "title", direction: "asc" };
    case "status":
      return { sortBy: "status", direction: "asc" };
    case "newest":
    default:
      return { sortBy: "createdAt", direction: "desc" };
  }
}

function mapStatusParam(status) {
  if (!status || status === "all") return undefined;
  const upper = String(status).toUpperCase();
  if (upper === "ACTIVE") return "ACTIVE";
  if (upper === "DISABLED" || upper === "ARCHIVED") return "DISABLED";
  return undefined;
}

export const linkService = {
  async listLinks(query = {}) {
    if (IS_MOCK) {
      return mockCall("mockListLinks", "mock-workspace-1", query);
    }

    const uiPage = Math.max(1, Number.parseInt(query.page ?? "1", 10) || 1);
    const size = Math.min(
      50,
      Math.max(1, Number.parseInt(query.pageSize ?? "10", 10) || 10)
    );
    const { sortBy, direction } = mapSortParams(query.sort);
    const status = mapStatusParam(query.status);
    const q = typeof query.search === "string" ? query.search.trim() : "";

    const params = new URLSearchParams({
      page: String(uiPage - 1),
      size: String(size),
      sortBy,
      direction,
    });
    if (status) params.set("status", status);
    if (q) params.set("q", q);

    const response = await apiFetch(`/api/v1/links?${params.toString()}`, {
      method: "GET",
      auth: true,
    });

    const items = Array.isArray(response?.content)
      ? response.content.map(normalizeLink)
      : [];

    return {
      items,
      page: (Number(response?.page) || 0) + 1,
      pageSize: Number(response?.size) || size,
      totalCount: Number(response?.totalElements) || 0,
      totalPages: Number(response?.totalPages) || 0,
    };
  },

  async getLink(linkId) {
    if (IS_MOCK) {
      return mockCall("mockGetLink", "mock-workspace-1", linkId);
    }

    const response = await apiFetch(`/api/v1/links/${encodeURIComponent(linkId)}`, {
      method: "GET",
      auth: true,
    });
    return normalizeLink(response);
  },

  async createLink(data) {
    if (IS_MOCK) {
      return mockCall("mockCreateLink", "mock-workspace-1", data);
    }

    const payload = {
      destinationUrl: (data.destinationUrl ?? data.destination ?? "").trim(),
    };
    if (data.title && data.title.trim()) {
      payload.title = data.title.trim();
    }
    if (data.expiresAt) {
      payload.expiresAt = data.expiresAt;
    }

    const response = await apiFetch("/api/v1/links", {
      method: "POST",
      auth: true,
      body: payload,
    });
    return normalizeLink(response);
  },

  async updateLink(linkId, data) {
    if (IS_MOCK) {
      return mockCall("mockUpdateLink", "mock-workspace-1", linkId, data);
    }

    const payload = {};
    if (data.destinationUrl !== undefined || data.destination !== undefined) {
      payload.destinationUrl = (
        data.destinationUrl ??
        data.destination ??
        ""
      ).trim();
    }
    if ("title" in data) {
      const trimmedTitle =
        typeof data.title === "string" ? data.title.trim() : "";
      payload.title = trimmedTitle.length > 0 ? trimmedTitle : null;
    }
    if ("expiresAt" in data) {
      payload.expiresAt = data.expiresAt || null;
    }
    if (data.status !== undefined) {
      payload.status =
        String(data.status).toUpperCase() === "DISABLED"
          ? "DISABLED"
          : "ACTIVE";
    }

    const response = await apiFetch(`/api/v1/links/${encodeURIComponent(linkId)}`, {
      method: "PATCH",
      auth: true,
      body: payload,
    });
    return normalizeLink(response);
  },

  async disableLink(linkId) {
    if (IS_MOCK) {
      return mockCall("mockArchiveLink", "mock-workspace-1", linkId);
    }
    return this.updateLink(linkId, { status: "DISABLED" });
  },

  async enableLink(linkId) {
    if (IS_MOCK) {
      return mockCall("mockRestoreLink", "mock-workspace-1", linkId);
    }
    return this.updateLink(linkId, { status: "ACTIVE" });
  },

  async deleteLink(linkId) {
    if (IS_MOCK) {
      return mockCall("mockDeleteLink", "mock-workspace-1", linkId);
    }
    await apiFetch(`/api/v1/links/${encodeURIComponent(linkId)}`, {
      method: "DELETE",
      auth: true,
    });
    return { success: true };
  },

  async bulkDisable(linkIds = []) {
    if (IS_MOCK) {
      return mockCall("mockBulkArchive", "mock-workspace-1", linkIds);
    }

    const results = [];
    for (const id of linkIds) {
      try {
        await this.disableLink(id);
        results.push({ id, success: true });
      } catch (err) {
        results.push({ id, success: false, error: err });
        if (err?.status === 401 || err?.status === 429) break;
      }
    }
    const pendingIds = new Set(results.map((r) => r.id));
    for (const id of linkIds) {
      if (!pendingIds.has(id)) {
        results.push({ id, success: false });
      }
    }
    return { results };
  },

  async bulkDelete(linkIds = []) {
    if (IS_MOCK) {
      return mockCall("mockBulkDelete", "mock-workspace-1", linkIds);
    }

    const results = [];
    for (const id of linkIds) {
      try {
        await this.deleteLink(id);
        results.push({ id, success: true });
      } catch (err) {
        results.push({ id, success: false, error: err });
        if (err?.status === 401 || err?.status === 429) break;
      }
    }
    const pendingIds = new Set(results.map((r) => r.id));
    for (const id of linkIds) {
      if (!pendingIds.has(id)) {
        results.push({ id, success: false });
      }
    }
    return { results };
  },
};
