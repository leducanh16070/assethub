// services/permissionService.ts
import { db } from './db.ts';
import { ResourceType, ActionType, RoleName } from '../src/config/permissions.ts';

/**
 * Lấy tất cả quyền của user thông qua kết nối bảng user_roles -> role_permissions -> permissions
 */
export async function getUserPermissions(userId: string): Promise<Array<{ resource: ResourceType; action: ActionType }>> {
  const userRoles = db.userRoles.filter(ur => ur.userId === userId);
  const permissionsList: Array<{ resource: ResourceType; action: ActionType }> = [];

  userRoles.forEach(ur => {
    const rps = db.rolePermissions.filter(rp => rp.roleId === ur.roleId);
    rps.forEach(rp => {
      const perm = db.permissions.find(p => p.id === rp.permissionId);
      if (perm) {
        permissionsList.push({
          resource: perm.resource as ResourceType,
          action: perm.action as ActionType
        });
      }
    });
  });

  return permissionsList;
}

/**
 * Kiểm tra user có quyền thực hiện hành động cụ thể trên resource chỉ định không
 */
export async function hasPermission(userId: string, resource: ResourceType, action: ActionType): Promise<boolean> {
  const permissions = await getUserPermissions(userId);
  return permissions.some(p => p.resource === resource && p.action === action);
}

/**
 * Lấy danh sách role của user, sắp xếp theo độ ưu tiên tăng dần (priority tốt nhất lên đầu)
 */
export async function getUserRoles(userId: string): Promise<Array<{ name: RoleName; priority: number }>> {
  const userRoles = db.userRoles.filter(ur => ur.userId === userId);
  const rolesFound: Array<{ name: RoleName; priority: number }> = [];

  userRoles.forEach(ur => {
    const roleObj = db.roles.find(r => r.id === ur.roleId);
    if (roleObj) {
      rolesFound.push({
        name: roleObj.name,
        priority: roleObj.priority
      });
    }
  });

  // Sắp xếp ưu tiên: priority càng nhỏ (ví dụ admin: 10) thì độ ưu tiên càng cao
  return rolesFound.sort((a, b) => a.priority - b.priority);
}
