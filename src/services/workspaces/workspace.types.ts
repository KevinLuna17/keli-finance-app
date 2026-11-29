export type GetToken = () => Promise<string | null>;

export type WorkspaceType = "personal" | "shared";

export type WorkspaceMemberRole = "owner" | "member";

export type CurrentWorkspace = {
  id: string;
  name: string;
  type: WorkspaceType;
  currency: string;
  role: WorkspaceMemberRole;
  /** Shared workspace whose owner has no active Keli Plus: view only. */
  isReadOnly: boolean;
};

export type Workspace = {
  id: string;
  name: string;
  type: WorkspaceType;
  currency: string;
  ownerId: string;
  role: WorkspaceMemberRole;
  isReadOnly: boolean;
  createdAt: string;
  updatedAt: string | null;
};

export type CreateWorkspaceRequest = {
  name: string;
  currency: string;
};

export type UpdateWorkspaceRequest = {
  name: string;
};

export type UpdateWorkspaceCurrencyRequest = {
  currency: string;
};

export const WORKSPACE_ENDPOINTS = {
  base: "/workspaces",
  current: "/workspaces/current",
  byId: (id: string) => `/workspaces/${id}`,
  currency: (id: string) => `/workspaces/${id}/currency`,
} as const;
