const roleCapabilities = {
  Owner: [
    "workspace.rename",
    "workspace.delete",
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
    "workspace.rename",
    "members.invite",
    "members.changeRole",
    "members.remove",
    "links.create",
    "links.edit",
    "links.archive",
    "links.delete",
    "links.view",
  ],
  Member: ["links.create", "links.edit", "links.archive", "links.view"],
  Viewer: ["links.view"],
};

export function can(role, capability) {
  return roleCapabilities[role]?.includes(capability) ?? false;
}

export { roleCapabilities };
