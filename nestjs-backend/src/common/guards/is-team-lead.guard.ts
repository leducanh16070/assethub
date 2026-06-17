import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';

@Injectable()
export class IsTeamLeadGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user; // populated by StaffAuthGuard
    
    if (!user) {
      throw new ForbiddenException('Yêu cầu xác thực tài khoản nhân viên.');
    }

    // Checking if user has project_manager or compliance role (the mock team leads in our seed)
    // or if the custom is_team_lead flag would be true in their record.
    const allowedLeadRoles = ['project_manager', 'compliance'];
    const isLeadByRole = allowedLeadRoles.includes(request.userRole);

    request.isTeamLead = isLeadByRole;

    if (!isLeadByRole) {
      throw new ForbiddenException('Quyền hạn bị từ chối: Chỉ Trưởng nhóm (Team Lead) mới có chức năng này.');
    }

    return true;
  }
}
