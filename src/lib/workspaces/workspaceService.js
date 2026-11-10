import { siteConfig } from "@/config/site";

const isMock = siteConfig.api.mode === "mock";

async function adapter() {
  if (!isMock)
    throw new Error(
      "Live workspace endpoints are not implemented. Set NEXT_PUBLIC_API_MODE=mock."
    );
  return import("./mockWorkspaceAdapter");
}

async function call(method, ...args) {
  const mockAdapter = await adapter();
  return mockAdapter[method](...args);
}

export const workspaceService = {
  getCurrentWorkspace: (workspaceId) =>
    call("mockGetCurrentWorkspace", workspaceId),
  listWorkspaces: () => call("mockListWorkspaces"),
  createWorkspace: (data) => call("mockCreateWorkspace", data),
  updateWorkspace: (workspaceId, data) =>
    call("mockUpdateWorkspace", workspaceId, data),
  deleteWorkspace: (workspaceId, data) =>
    call("mockDeleteWorkspace", workspaceId, data),
  listMembers: (workspaceId) => call("mockListMembers", workspaceId),
  changeMemberRole: (workspaceId, memberId, role) =>
    call("mockChangeMemberRole", workspaceId, memberId, role),
  removeMember: (workspaceId, memberId) =>
    call("mockRemoveMember", workspaceId, memberId),
  inviteMember: (workspaceId, data) =>
    call("mockInviteMember", workspaceId, data),
  listInvitations: (workspaceId) => call("mockListInvitations", workspaceId),
  resendInvitation: (workspaceId, invitationId) =>
    call("mockResendInvitation", workspaceId, invitationId),
  revokeInvitation: (workspaceId, invitationId) =>
    call("mockRevokeInvitation", workspaceId, invitationId),
  getInvitation: (token) => call("mockGetInvitation", token),
  acceptInvitation: (token) => call("mockAcceptInvitation", token),
  declineInvitation: (token) => call("mockDeclineInvitation", token),
};
