import { siteConfig } from "@/config/site";

const isMock = siteConfig.api.mode === "mock";

async function adapter() {
  if (!isMock) {
    throw new Error(
      "Live link endpoints are not implemented. Set NEXT_PUBLIC_API_MODE=mock."
    );
  }
  return import("./mockLinkAdapter");
}

async function call(method, ...args) {
  const mockAdapter = await adapter();
  return mockAdapter[method](...args);
}

export const linkService = {
  listLinks: (workspaceId, query) => call("mockListLinks", workspaceId, query),
  getLink: (workspaceId, linkId) => call("mockGetLink", workspaceId, linkId),
  createLink: (workspaceId, data) => call("mockCreateLink", workspaceId, data),
  updateLink: (workspaceId, linkId, data) =>
    call("mockUpdateLink", workspaceId, linkId, data),
  archiveLink: (workspaceId, linkId) =>
    call("mockArchiveLink", workspaceId, linkId),
  restoreLink: (workspaceId, linkId) =>
    call("mockRestoreLink", workspaceId, linkId),
  deleteLink: (workspaceId, linkId) =>
    call("mockDeleteLink", workspaceId, linkId),
  bulkArchive: (workspaceId, linkIds) =>
    call("mockBulkArchive", workspaceId, linkIds),
  bulkDelete: (workspaceId, linkIds) =>
    call("mockBulkDelete", workspaceId, linkIds),
};
