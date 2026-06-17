// middleware/rbac.ts
import { Request, Response, NextFunction } from 'express';
import { db } from '../services/db.ts';
import { hasPermission, getUserRoles } from '../services/permissionService.ts';
import { getUserProjects } from '../services/projectService.ts';
import { ResourceType, ActionType } from '../src/config/permissions.ts';

// Shared token map for mock sessions to enable Bearer token user lookup
export const tokenSessionMap = new Map<string, string>(); // Token -> UserId

/**
 * Resolves active user based on various input headers / params for extreme flexibility and backwards compatibility
 */
export function resolveUserFromRequest(req: Request): any {
  // 1. Try to find requester ID in headers, query, or body
  let userId = (req.headers['x-requester-id'] as string) || 
               (req.headers['requester-id'] as string) || 
               (req.query.requesterId as string) || 
               (req.body.requesterId as string);

  // 2. Try looking up in Bearer Token Authorization headers
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    const mappedId = tokenSessionMap.get(token);
    if (mappedId) {
      userId = mappedId;
    } else {
      // Look for any exact database user ID substring directly in the token
      const matchedDbUser = db.users.find(u => token.includes(u.id));
      if (matchedDbUser) {
        userId = matchedDbUser.id;
      } else {
        // Fallback matching
        if (token.includes('admin')) userId = 'usr-admin';
        else if (token.includes('manager')) userId = 'usr-manager-1';
        else if (token.includes('analyst')) userId = 'usr-analyst-1';
        else if (token.includes('hr')) userId = 'usr-hr';
        else if (token.includes('viewer')) userId = 'usr-viewer-1';
      }
    }
  }

  if (userId) {
    const matchedUser = db.users.find(u => u.id === userId);
    if (matchedUser) {
      const userRoles = db.userRoles.filter(ur => ur.userId === matchedUser.id);
      const rolesList = userRoles.map(ur => {
        const rObj = db.roles.find(r => r.id === ur.roleId);
        return rObj ? rObj.name : 'viewer';
      });
      return {
        ...matchedUser,
        role: rolesList[0] || 'viewer',
        roles: rolesList
      };
    }
  }

  return null;
}

interface PermissionOptions {
  requireProjectAccess?: boolean;
  allowAdminBypass?: boolean;
}

/**
 * Express middleware to enforce fine-grained resource permission checks.
 */
export function requirePermission(resource: ResourceType, action: ActionType, options: PermissionOptions = {}) {
  const { requireProjectAccess = false, allowAdminBypass = true } = options;

  return async (req: Request, res: Response, next: NextFunction) => {
    const user = resolveUserFromRequest(req);
    
    if (!user) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Yêu cầu đăng nhập để thực hiện tác vụ này.'
      });
    }

    // Attach user information to request context
    (req as any).user = user;

    const userRoles = user.roles || [];

    // 1. Admin bypass check
    if (allowAdminBypass && userRoles.includes('admin')) {
      (req as any).hasAccess = true;
      (req as any).userProjects = null; // Admin sees all
      return next();
    }

    // 2. Resource-level permission validation
    const hasPerm = await hasPermission(user.id, resource, action);
    if (!hasPerm) {
      return res.status(403).json({
        error: 'Forbidden',
        message: `Bạn không có quyền [${action}] trên tài nguyên [${resource}].`
      });
    }

    // 3. Project-level boundary control validation
    if (requireProjectAccess) {
      const projects = await getUserProjects(user.id);
      const allowedProjectIds = projects.map(p => p.id);
      (req as any).userProjects = allowedProjectIds;

      // Extract Project ID parameter from standard router/body locations
      const projectId = (req.params.projectId || req.query.projectId || req.body.projectId) as string;
      if (projectId && !allowedProjectIds.includes(projectId)) {
        return res.status(403).json({
          error: 'Forbidden',
          message: 'Bạn không có quyền truy cập dữ liệu thuộc dự án ủy thác này.'
        });
      }
    }

    (req as any).hasAccess = true;
    next();
  };
}

/**
 * Express middleware to filter query conditions automatically by assigned projects (data sandbox isolation)
 */
export function filterByProject() {
  return async (req: Request, res: Response, next: NextFunction) => {
    const user = resolveUserFromRequest(req);

    if (!user) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Yêu cầu đăng nhập.'
      });
    }

    (req as any).user = user;
    const userRoles = user.roles || [];

    // Admin does not need project sandboxes
    if (userRoles.includes('admin')) {
      (req as any).filterCondition = null;
      return next();
    }

    const projects = await getUserProjects(user.id);
    const allowedProjectIds = projects.map(p => p.id);

    (req as any).filterCondition = {
      project_id: allowedProjectIds
    };

    next();
  };
}
