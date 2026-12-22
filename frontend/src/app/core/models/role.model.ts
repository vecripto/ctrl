export type ResourceType = 'MENU' | 'BUTTON';

export interface Resource {
  id: number;
  key: string;
  label: string;
  type: ResourceType;
  container: string;
}

export interface Role {
  id: number;
  name: string;
  description: string;
  resourceCount: number;
}

export interface RoleRequest {
  name: string;
  description: string;
}
