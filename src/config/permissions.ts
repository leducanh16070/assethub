// src/config/permissions.ts

export type ResourceType = 
  | 'asset' 
  | 'client' 
  | 'report' 
  | 'risk' 
  | 'vault' 
  | 'transaction' 
  | 'partner' 
  | 'candidate' 
  | 'staff'
  | 'audit';

export type ActionType = 
  | 'create' 
  | 'read' 
  | 'update' 
  | 'delete' 
  | 'approve' 
  | 'reject' 
  | 'simulate' 
  | 'upload' 
  | 'download' 
  | 'export';

export interface Permission {
  resource: ResourceType;
  action: ActionType;
  description: string;
}

export type RoleName = 'admin' | 'hr' | 'project_manager' | 'analyst' | 'compliance' | 'viewer' | 'client';

// Fixed priorities for roles
export const ROLE_PRIORITIES: Record<RoleName, number> = {
  admin: 10,
  hr: 20,
  project_manager: 30,
  analyst: 40,
  compliance: 50,
  viewer: 60,
  client: 70
};

// Precise static mapping of role permissions for instant authorization
export const ROLE_PERMISSIONS: Record<RoleName, Array<[ResourceType, ActionType]>> = {
  client: [
    ['client', 'read'], ['client', 'update'],
    ['asset', 'read'],
    ['report', 'read']
  ],
  admin: [
    ['asset', 'create'], ['asset', 'read'], ['asset', 'update'], ['asset', 'delete'],
    ['client', 'create'], ['client', 'read'], ['client', 'update'], ['client', 'delete'],
    ['report', 'create'], ['report', 'read'], ['report', 'update'], ['report', 'delete'], ['report', 'export'],
    ['risk', 'read'], ['risk', 'update'], ['risk', 'simulate'],
    ['vault', 'upload'], ['vault', 'download'], ['vault', 'delete'],
    ['transaction', 'create'], ['transaction', 'read'], ['transaction', 'update'], ['transaction', 'approve'],
    ['candidate', 'read'], ['candidate', 'approve'], ['candidate', 'reject'],
    ['staff', 'create'], ['staff', 'read'], ['staff', 'update'], ['staff', 'delete'],
    ['partner', 'create'], ['partner', 'read'], ['partner', 'update'], ['partner', 'delete'],
    ['audit', 'read']
  ],
  
  hr: [
    ['candidate', 'read'], ['candidate', 'approve'], ['candidate', 'reject'],
    ['staff', 'create'], ['staff', 'read'], ['staff', 'update'], ['staff', 'delete'],
    ['client', 'read']
  ],
  
  project_manager: [
    ['asset', 'create'], ['asset', 'read'], ['asset', 'update'],
    ['client', 'read'], ['client', 'update'],
    ['report', 'read'], ['report', 'export'],
    ['risk', 'read'],
    ['staff', 'read'],
    ['transaction', 'create'], ['transaction', 'read']
  ],
  
  analyst: [
    ['asset', 'read'],
    ['client', 'read'],
    ['report', 'read'], ['report', 'export'],
    ['risk', 'read'],
    ['staff', 'read']
  ],
  
  compliance: [
    ['audit', 'read'],
    ['asset', 'read'],
    ['client', 'read'],
    ['staff', 'read'],
    ['transaction', 'read']
  ],
  
  viewer: [
    ['asset', 'read'],
    ['client', 'read'],
    ['staff', 'read']
  ]
};
