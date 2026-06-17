import { Controller, Get, Put, Delete, Body, Param, Request, UseGuards, NotFoundException, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { StaffAuthGuard } from '../../common/guards/staff-auth.guard';
import { IsTeamLeadGuard } from '../../common/guards/is-team-lead.guard';
import { TeamService } from './team.service';

@Controller('staff')
@UseGuards(StaffAuthGuard)
export class TeamController {
  constructor(private readonly teamService: TeamService) {}

  @Get('my-team')
  async getMyTeam(@Request() req: any) {
    const staffId = req.staffId;
    
    try {
      const team = this.teamService.getTeamByStaffId(staffId);
      const teamLead = this.teamService.getTeamLead(team.id);
      const members = this.teamService.getTeamMembers(team.id, staffId, req.userRole);

      return {
        team: {
          id: team.id,
          name: team.name,
          department: team.department
        },
        teamLead,
        members
      };
    } catch (err) {
      throw err;
    }
  }

  @Put('team/members/:memberId/role')
  @UseGuards(IsTeamLeadGuard)
  async updateMemberRole(
    @Param('memberId') memberId: string,
    @Body('role') role: string
  ) {
    if (!role) {
      throw new ForbiddenException('Yêu cầu cung cấp chức vụ mới.');
    }
    return this.teamService.updateTeamMemberRole(memberId, role);
  }

  @Delete('team/members/:memberId')
  @UseGuards(IsTeamLeadGuard)
  async removeMember(@Param('memberId') memberId: string) {
    return this.teamService.removeTeamMember(memberId);
  }
}
