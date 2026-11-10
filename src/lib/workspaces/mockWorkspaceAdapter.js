import { ApiError } from "@/lib/api/problem";

const MOCK_DELAY_MS = 450;

let workspaces = [
  {
    id: "mock-workspace-1",
    name: "Sample workspace",
    slug: "sample-workspace",
    role: "Owner",
    plan: "free",
  },
];

let members = [
  {
    id: "mock-member-1",
    name: "Mock user",
    email: "mock.user@example.test",
    role: "Owner",
    joinedAt: "2026-10-01T00:00:00.000Z",
  },
  {
    id: "mock-member-2",
    name: "Alex Rivera",
    email: "alex@example.test",
    role: "Admin",
    joinedAt: "2026-10-15T00:00:00.000Z",
  },
  {
    id: "mock-member-3",
    name: "Taylor Chen",
    email: "taylor@example.test",
    role: "Member",
    joinedAt: "2026-10-22T00:00:00.000Z",
  },
  {
    id: "mock-member-4",
    name: "Jordan Lee",
    email: "jordan@example.test",
    role: "Viewer",
    joinedAt: "2026-10-25T00:00:00.000Z",
  },
];

let invitations = [
  {
    id: "mock-invitation-1",
    workspaceId: "mock-workspace-1",
    workspaceName: "Sample workspace",
    email: "pending.teammate@example.test",
    role: "Member",
    status: "pending",
    createdAt: "2026-10-28T12:00:00.000Z",
  },
];

const delay = () =>
  new Promise((resolve) => setTimeout(resolve, MOCK_DELAY_MS));

function throwMockFailure(value) {
  const input = JSON.stringify(value).toLowerCase();
  const failures = {
    "fail-validation": [422, "VALIDATION_ERROR", "mock-workspace-0001"],
    "fail-forbidden": [403, "FORBIDDEN", "mock-workspace-0002"],
    "fail-conflict": [409, "CONFLICT", "mock-workspace-0003"],
    "fail-ratelimit": [429, "RATE_LIMITED", "mock-workspace-0004"],
    "fail-server": [500, "INTERNAL_ERROR", "mock-workspace-0005"],
  };
  const match = Object.entries(failures).find(([magic]) =>
    input.includes(magic)
  );
  if (!match) return;

  const [, [status, code, correlationId]] = match;
  throw new ApiError({
    status,
    title: "Mock request failed",
    code,
    correlationId,
  });
}

function requireWorkspace(workspaceId) {
  const workspace = workspaces.find((item) => item.id === workspaceId);
  if (!workspace) {
    throw new ApiError({
      status: 404,
      title: "Workspace not found",
      code: "NOT_FOUND",
      correlationId: "mock-workspace-0006",
    });
  }
  return workspace;
}

export async function mockGetCurrentWorkspace(workspaceId) {
  await delay();
  if (workspaceId) {
    return requireWorkspace(workspaceId);
  }
  return workspaces[0] || null;
}

export async function mockListWorkspaces() {
  await delay();
  return workspaces;
}

export async function mockCreateWorkspace(data) {
  await delay();
  throwMockFailure(data);
  const slug =
    data.slug ||
    data.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  if (workspaces.some((workspace) => workspace.slug === slug)) {
    throw new ApiError({
      status: 409,
      title: "Workspace already exists",
      code: "CONFLICT",
      correlationId: "mock-workspace-0007",
    });
  }
  const workspace = {
    id: `mock-workspace-${Date.now()}`,
    name: data.name,
    slug,
    role: "Owner",
  };
  workspaces = [...workspaces, workspace];
  return workspace;
}

export async function mockUpdateWorkspace(workspaceId, data) {
  await delay();
  throwMockFailure(data);
  const workspace = requireWorkspace(workspaceId);
  Object.assign(workspace, { name: data.name ?? workspace.name });
  return workspace;
}

export async function mockDeleteWorkspace(workspaceId, data) {
  await delay();
  throwMockFailure(data);
  requireWorkspace(workspaceId);
  workspaces = workspaces.filter((workspace) => workspace.id !== workspaceId);
}

export async function mockListMembers(workspaceId) {
  await delay();
  requireWorkspace(workspaceId);
  return members;
}

export async function mockChangeMemberRole(workspaceId, memberId, role) {
  await delay();
  throwMockFailure({ memberId, role });
  requireWorkspace(workspaceId);
  const member = members.find((item) => item.id === memberId);
  if (!member)
    throw new ApiError({
      status: 404,
      title: "Member not found",
      code: "NOT_FOUND",
      correlationId: "mock-workspace-0008",
    });
  member.role = role;
  return member;
}

export async function mockRemoveMember(workspaceId, memberId) {
  await delay();
  throwMockFailure(memberId);
  requireWorkspace(workspaceId);
  members = members.filter((member) => member.id !== memberId);
}

export async function mockInviteMember(workspaceId, data) {
  await delay();
  throwMockFailure(data);
  requireWorkspace(workspaceId);
  const emailLower = (data.email || "").toLowerCase();
  if (
    invitations.some(
      (invitation) => invitation.email.toLowerCase() === emailLower
    ) ||
    members.some(
      (member) => member.email.toLowerCase() === emailLower
    )
  ) {
    throw new ApiError({
      status: 409,
      title: "Invitation already exists",
      code: "CONFLICT",
      correlationId: "mock-workspace-0009",
      fieldErrors: [
        {
          field: "email",
          message: "This email is already a workspace member or has a pending invitation.",
        },
      ],
    });
  }
  const invitation = {
    id: `mock-invitation-${Date.now()}`,
    workspaceId,
    workspaceName: requireWorkspace(workspaceId).name,
    email: data.email,
    role: data.role,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  invitations = [...invitations, invitation];
  return invitation;
}

export async function mockListInvitations(workspaceId) {
  await delay();
  requireWorkspace(workspaceId);
  return invitations.filter(
    (invitation) => invitation.workspaceId === workspaceId
  );
}

export async function mockResendInvitation(workspaceId, invitationId) {
  await delay();
  throwMockFailure(invitationId);
  requireWorkspace(workspaceId);
  const found = invitations.find((invitation) => invitation.id === invitationId);
  if (!found) {
    throw new ApiError({
      status: 404,
      title: "Invitation not found",
      code: "NOT_FOUND",
      correlationId: "mock-workspace-0010",
    });
  }
  return found;
}

export async function mockRevokeInvitation(workspaceId, invitationId) {
  await delay();
  requireWorkspace(workspaceId);
  invitations = invitations.filter(
    (invitation) => invitation.id !== invitationId
  );
}

export async function mockGetInvitation(token) {
  await delay();
  throwMockFailure(token);
  if (token === "invite-missing") {
    throw new ApiError({
      status: 404,
      title: "Invitation not found",
      code: "NOT_FOUND",
      correlationId: "mock-invite-0404",
    });
  }
  if (token === "invite-expired") {
    return {
      id: token,
      workspaceName: "Sample workspace",
      role: "Member",
      status: "expired",
    };
  }
  if (token === "invite-revoked") {
    return {
      id: token,
      workspaceName: "Sample workspace",
      role: "Member",
      status: "revoked",
    };
  }
  if (token === "invite-accepted") {
    return {
      id: token,
      workspaceName: "Sample workspace",
      role: "Member",
      status: "accepted",
    };
  }
  return (
    invitations.find((invitation) => invitation.id === token) ?? {
      id: token,
      workspaceName: "Sample workspace",
      role: "Member",
      status: "pending",
    }
  );
}

export async function mockAcceptInvitation(token) {
  await delay();
  throwMockFailure(token);
  if (
    token === "invite-expired" ||
    token === "invite-revoked" ||
    token === "invite-missing"
  ) {
    throw new ApiError({
      status: 400,
      title: "Cannot accept invalid invitation",
      code: "INVITATION_INVALID",
      correlationId: "mock-invite-0400",
    });
  }
  return {
    id: token,
    workspaceName: "Sample workspace",
    role: "Member",
    status: "accepted",
  };
}

export async function mockDeclineInvitation(token) {
  await delay();
  throwMockFailure(token);
}
