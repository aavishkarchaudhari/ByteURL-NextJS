import { siteConfig } from "@/config/site";
import { ApiError } from "@/lib/api/problem";
import { reservedAliases } from "@/lib/validation/link";

const MOCK_DELAY_MS = 450;
const DEFAULT_PAGE_SIZE = 10;

const linksByWorkspace = new Map([
  [
    "mock-workspace-1",
    [
      {
        id: "mock-link-1",
        alias: "sample-docs",
        destination: "https://docs.example.test/getting-started",
        title: "Sample documentation",
        tags: ["sample"],
        status: "active",
        createdAt: "2026-10-20T09:00:00.000Z",
        createdById: "mock-user-id",
      },
      {
        id: "mock-link-2",
        alias: "sample-status",
        destination: "https://status.example.test/",
        title: "Sample status page",
        tags: ["sample"],
        status: "archived",
        createdAt: "2026-10-18T09:00:00.000Z",
        createdById: "mock-user-id",
      },
    ],
  ],
]);

const delay = () =>
  new Promise((resolve) => setTimeout(resolve, MOCK_DELAY_MS));

function apiError(status, title, code, correlationId, fieldErrors) {
  return new ApiError({ status, title, code, correlationId, fieldErrors });
}

function throwMagicFailure(value) {
  const input = JSON.stringify(value).toLowerCase();
  if (input.includes("fail-conflict")) {
    throw apiError(
      409,
      "Alias already exists",
      "ALIAS_CONFLICT",
      "mock-link-0010",
      [{ field: "alias", message: "This alias is taken. Try another." }]
    );
  }
  if (input.includes("fail-quota")) {
    throw apiError(
      409,
      "Link quota reached",
      "LINK_QUOTA_REACHED",
      "mock-link-0008"
    );
  }
  const failures = {
    "fail-forbidden": [403, "FORBIDDEN", "mock-link-0001"],
    "fail-not-found": [404, "NOT_FOUND", "mock-link-0002"],
    "fail-ratelimit": [429, "RATE_LIMITED", "mock-link-0003"],
    "fail-server": [500, "INTERNAL_ERROR", "mock-link-0004"],
  };
  const match = Object.entries(failures).find(([magic]) =>
    input.includes(magic)
  );
  if (!match) return;

  const [, [status, code, correlationId]] = match;
  throw apiError(status, "Mock request failed", code, correlationId);
}

function getWorkspaceLinks(workspaceId) {
  if (!linksByWorkspace.has(workspaceId)) linksByWorkspace.set(workspaceId, []);
  return linksByWorkspace.get(workspaceId);
}

function getFreePlanLimit() {
  return siteConfig.plans.list.find((plan) => plan.id === "free").activeLinks;
}

function validateLinkInput(data) {
  if (data.alias && reservedAliases.includes(data.alias.toLowerCase())) {
    throw apiError(
      422,
      "Alias is reserved",
      "VALIDATION_ERROR",
      "mock-link-0005",
      [{ field: "alias", message: "This alias is reserved." }]
    );
  }
  if (JSON.stringify(data).toLowerCase().includes("fail-validation")) {
    throw apiError(
      422,
      "Validation failed",
      "VALIDATION_ERROR",
      "mock-link-0006"
    );
  }
}

function findLink(workspaceId, linkId) {
  const link = getWorkspaceLinks(workspaceId).find(
    (item) => item.id === linkId
  );
  if (!link) {
    throw apiError(404, "Link not found", "NOT_FOUND", "mock-link-0007");
  }
  return link;
}

function normalizeQuery(query = {}) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const pageSize = Math.min(
    50,
    Math.max(1, Number.parseInt(query.pageSize, 10) || DEFAULT_PAGE_SIZE)
  );
  return {
    page,
    pageSize,
    search: String(query.search ?? "")
      .trim()
      .toLowerCase(),
    status: ["active", "archived", "all"].includes(query.status)
      ? query.status
      : "active",
    sort: ["oldest", "alias"].includes(query.sort) ? query.sort : "newest",
    tags: Array.isArray(query.tags) ? query.tags : [],
  };
}

function listResult(workspaceId, query) {
  const normalized = normalizeQuery(query);
  const filtered = getWorkspaceLinks(workspaceId)
    .filter((link) => {
      if (normalized.status === "all") return true;
      return link.status === normalized.status;
    })
    .filter((link) => {
      if (!normalized.search) return true;
      return [link.alias, link.destination, link.title]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(normalized.search));
    })
    .filter((link) => normalized.tags.every((tag) => link.tags.includes(tag)))
    .sort((left, right) => {
      if (normalized.sort === "alias")
        return left.alias.localeCompare(right.alias);
      const comparison = left.createdAt.localeCompare(right.createdAt);
      return normalized.sort === "oldest" ? comparison : -comparison;
    });
  const totalCount = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / normalized.pageSize));
  const page = Math.min(normalized.page, totalPages);
  const offset = (page - 1) * normalized.pageSize;

  return {
    items: filtered.slice(offset, offset + normalized.pageSize),
    page,
    pageSize: normalized.pageSize,
    totalCount,
    totalPages,
  };
}

export async function mockListLinks(workspaceId, query) {
  await delay();
  throwMagicFailure(query);
  return listResult(workspaceId, query);
}

export async function mockGetLink(workspaceId, linkId) {
  await delay();
  throwMagicFailure(linkId);
  return findLink(workspaceId, linkId);
}

export async function mockCreateLink(workspaceId, data) {
  await delay();
  throwMagicFailure(data);
  validateLinkInput(data);
  const links = getWorkspaceLinks(workspaceId);
  if (
    links.filter((link) => link.status === "active").length >=
    getFreePlanLimit()
  ) {
    throw apiError(
      409,
      "Link quota reached",
      "LINK_QUOTA_REACHED",
      "mock-link-0008"
    );
  }
  if (
    data.alias &&
    (data.alias.toLowerCase() === "taken" ||
      links.some((link) => link.alias.toLowerCase() === data.alias.toLowerCase()))
  ) {
    throw apiError(
      409,
      "Alias already exists",
      "ALIAS_CONFLICT",
      "mock-link-0009",
      [{ field: "alias", message: "This alias is taken. Try another." }]
    );
  }

  const link = {
    id: `mock-link-${Date.now()}`,
    alias: data.alias || `sample-${links.length + 1}`,
    destination: data.destination,
    title: data.title,
    tags: data.tags ?? [],
    status: "active",
    createdAt: new Date().toISOString(),
    createdById: "mock-user-id",
  };
  links.unshift(link);
  return link;
}

export async function mockUpdateLink(workspaceId, linkId, data) {
  await delay();
  throwMagicFailure({ linkId, data });
  validateLinkInput(data);
  const link = findLink(workspaceId, linkId);
  Object.assign(link, {
    destination: data.destination,
    title: data.title,
    tags: data.tags ?? [],
    status: data.status ?? link.status,
  });
  return link;
}

export async function mockArchiveLink(workspaceId, linkId) {
  await delay();
  throwMagicFailure(linkId);
  const link = findLink(workspaceId, linkId);
  link.status = "archived";
  return link;
}

export async function mockRestoreLink(workspaceId, linkId) {
  await delay();
  throwMagicFailure(linkId);
  const link = findLink(workspaceId, linkId);
  link.status = "active";
  return link;
}

export async function mockDeleteLink(workspaceId, linkId) {
  await delay();
  throwMagicFailure(linkId);
  const links = getWorkspaceLinks(workspaceId);
  findLink(workspaceId, linkId);
  linksByWorkspace.set(
    workspaceId,
    links.filter((link) => link.id !== linkId)
  );
}

export async function mockBulkArchive(workspaceId, linkIds) {
  await delay();
  throwMagicFailure(linkIds);
  const links = getWorkspaceLinks(workspaceId);
  const results = linkIds.map((id) => {
    if (
      String(id).toLowerCase().includes("fail-item") ||
      String(id).toLowerCase().includes("fail-one")
    ) {
      return { id, success: false, error: "Could not archive link" };
    }
    const link = links.find((item) => item.id === id);
    if (!link) {
      return { id, success: false, error: "Link not found" };
    }
    link.status = "archived";
    return { id, success: true };
  });
  results.results = results;
  return results;
}

export async function mockBulkDelete(workspaceId, linkIds) {
  await delay();
  throwMagicFailure(linkIds);
  const links = getWorkspaceLinks(workspaceId);
  const results = linkIds.map((id) => {
    if (
      String(id).toLowerCase().includes("fail-item") ||
      String(id).toLowerCase().includes("fail-one")
    ) {
      return { id, success: false, error: "Could not delete link" };
    }
    const index = links.findIndex((item) => item.id === id);
    if (index === -1) {
      return { id, success: false, error: "Link not found" };
    }
    links.splice(index, 1);
    return { id, success: true };
  });
  results.results = results;
  return results;
}
