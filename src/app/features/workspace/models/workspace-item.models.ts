export type WorkspaceItemStatus = 'draft' | 'active' | 'archived';

export interface WorkspaceItem {
  id: string;
  title: string;
  status: WorkspaceItemStatus;
  updatedAt: string;
}

export interface CreateWorkspaceItemDto {
  title: string;
  status: WorkspaceItemStatus;
}

export interface UpdateWorkspaceItemDto {
  title?: string;
  status?: WorkspaceItemStatus;
}

export interface WorkspaceListResponse {
  items: WorkspaceItem[];
  total: number;
}