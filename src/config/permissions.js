const roleCapabilities = {
  Owner: [
    "workspace.ownership",
    "workspace.view",
    "workspace.rename",
    "workspace.delete",
    "members.view",
    "members.invite",
    "members.changeRole",
    "members.remove",
    "members.manageOwner",
    "links.create",
    "links.edit",
    "links.archive",
    "links.delete",
    "links.view",
  ],
  Admin: [
    "workspace.view",
    "workspace.rename",
    "members.view",
    "members.invite",
    "members.changeRole",
    "members.remove",
    "links.create",
    "links.edit",
    "links.archive",
    "links.delete",
    "links.view",
  ],
  Member: [
    "workspace.view",
    "members.view",
    "links.create",
    "links.edit",
    "links.archive",
    "links.view",
  ],
  Viewer: ["workspace.view", "members.view", "links.view"],
};

export function can(role, capability) {
  return roleCapabilities[role]?.includes(capability) ?? false;
}

export { roleCapabilities };
