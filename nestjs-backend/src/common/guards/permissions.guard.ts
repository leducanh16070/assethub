import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/core';
import { Reflector } from '@nestjs/core';
import { PERMISSION_KEY, PermissionMetadata } from '../decorators/permissions.decorator';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermission = this.reflector.getAllAndOverride<PermissionMetadata>(
      PERMISSION_KEY,
      [context.getHandler(), context.getClass()],
    );

    // If no permission metadata is set, route is publicly available (or only guarded by standard authenticator)
    if (!requiredPermission) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('Xác thực thất bại. Vui lòng đăng nhập.');
    }

    // Admins always bypass permission checks
    if (user.role === 'admin' || user.roles?.includes('admin')) {
      return true;
    }

    // Verify user claim scopes match target resource and action
    const userPermissions: Array<[string, string]> = user.permissions || [];
    
    const hasAccess = userPermissions.some(([resource, action]) => {
      const matchResource = resource === '*' || resource === requiredPermission.resource;
      const matchAction = action === '*' || action === requiredPermission.action;
      return matchResource && matchAction;
    });

    if (!hasAccess) {
      throw new ForbiddenException(
        `Quyền truy cập bị từ chối: Không có quyền [${requiredPermission.action}] trên phân hệ [${requiredPermission.resource}].`
      );
    }

    return true;
  }
}
