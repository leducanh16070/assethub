import { SetMetadata } from '@nestjs/common';

export interface PermissionMetadata {
  resource: string;
  action: string;
}

export const PERMISSION_KEY = 'required_permissions';

/**
 * Require distinct resource-action mappings (e.g. ('asset', 'create')) on endpoint
 */
export const RequirePermission = (resource: string, action: string) => 
  SetMetadata(PERMISSION_KEY, { resource, action });
