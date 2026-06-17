import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';

@Injectable()
export class TeamService {
  // Mock teams that mirrors the data in NestJS
  private mockTeams = [
    {
      id: 'team-pmo-analyst',
      name: 'Phòng Điều hành & Phân tích',
      department: 'Phòng Điều hành Dự án & Phân tích (PMO)',
      teamLeadId: 'STAFF-MGR01', // Trần Lê Minh Hoàng
      createdAt: new Date('2025-01-10'),
    },
    {
      id: 'team-compliance-legal',
      name: 'Ban Kiểm soát & Pháp chế',
      department: 'Pháp chế & Kiểm soát rủi ro',
      teamLeadId: 'STAFF-CMP03', // Lê Thị Hoài Thu
      createdAt: new Date('2025-01-15'),
    }
  ];

  private mockTeamMembers = [
    { id: 'tm-1', teamId: 'team-pmo-analyst', staffId: 'STAFF-MGR01', joinedAt: new Date('2025-01-10') },
    { id: 'tm-2', teamId: 'team-pmo-analyst', staffId: 'STAFF-ANA02', joinedAt: new Date('2025-01-10') },
    { id: 'tm-3', teamId: 'team-pmo-analyst', staffId: 'STAFF-VIW05', joinedAt: new Date('2025-05-15') },
    { id: 'tm-4', teamId: 'team-pmo-analyst', staffId: 'ASSET-S102', joinedAt: new Date('2025-01-10') },
    { id: 'tm-5', teamId: 'team-compliance-legal', staffId: 'STAFF-CMP03', joinedAt: new Date('2025-01-15') },
    { id: 'tm-6', teamId: 'team-compliance-legal', staffId: 'ASSET-M101', joinedAt: new Date('2025-01-15') },
    { id: 'tm-7', teamId: 'team-compliance-legal', staffId: 'STAFF-HR04', joinedAt: new Date('2025-01-15') }
  ];

  private mockStaff = [
    { id: 'STAFF-MGR01', fullName: 'Trần Lê Minh Hoàng', email: 'manager@demo.com', role: 'Quản lý Dự án Trung cấp', roleType: 'project_manager', teamId: 'team-pmo-analyst', isTeamLead: true },
    { id: 'STAFF-ANA02', fullName: 'Phạm Quốc Đạt', email: 'analyst@demo.com', role: 'Chuyên viên Phân tích Asset', roleType: 'analyst', teamId: 'team-pmo-analyst', isTeamLead: false },
    { id: 'STAFF-CMP03', fullName: 'Lê Thị Hoài Thu', email: 'compliance@demo.com', role: 'Trưởng ban Kiểm soát tuân thủ', roleType: 'compliance', teamId: 'team-compliance-legal', isTeamLead: true },
    { id: 'STAFF-HR04', fullName: 'Ngô Thị Hồng Nhung', email: 'hr@demo.com', role: 'Chuyên viên Nhân sự & Tuyển dụng', roleType: 'hr', teamId: 'team-compliance-legal', isTeamLead: false },
    { id: 'STAFF-VIW05', fullName: 'Vũ Hoàng Long', email: 'viewer@demo.com', role: 'Cộng tác viên Phân tích Thử việc', roleType: 'viewer', teamId: 'team-pmo-analyst', isTeamLead: false },
    { id: 'ASSET-M101', fullName: 'Lê Minh Anh', email: 'minhanh.le@aesthetiq.com', role: 'Chuyên viên Cao cấp', roleType: 'viewer', teamId: 'team-compliance-legal', isTeamLead: false },
    { id: 'ASSET-S102', fullName: 'Lâm Trần Anh', email: 'anh.lam@aesthetiq.com', role: 'Senior Asset Specialist', roleType: 'analyst', teamId: 'team-pmo-analyst', isTeamLead: false }
  ];

  getTeamByStaffId(staffId: string) {
    const staff = this.mockStaff.find(s => s.id === staffId || s.email === staffId);
    if (!staff) {
      throw new NotFoundException('Không tìm thấy hồ sơ nhân viên trong hệ thống.');
    }
    const team = this.mockTeams.find(t => t.id === staff.teamId);
    if (!team) {
      throw new NotFoundException('Nhân viên chưa được phân bổ vào team nào.');
    }
    return team;
  }

  getTeamMembers(teamId: string, staffId: string, requesterRole: string) {
    const membersList = this.mockTeamMembers.filter(tm => tm.teamId === teamId);
    return membersList.map(m => {
      const staffDet = this.mockStaff.find(s => s.id === m.staffId);
      if (!staffDet) return null;
      return {
        id: staffDet.id,
        fullName: staffDet.fullName,
        position: staffDet.role,
        role: staffDet.roleType,
        isTeamLead: staffDet.isTeamLead,
        joinedAt: m.joinedAt
      };
    }).filter(m => m !== null);
  }

  getTeamLead(teamId: string) {
    const team = this.mockTeams.find(t => t.id === teamId);
    if (!team) {
      throw new NotFoundException('Không tìm thấy team.');
    }
    const lead = this.mockStaff.find(s => s.id === team.teamLeadId);
    if (!lead) return null;
    return {
      id: lead.id,
      fullName: lead.fullName,
      position: lead.role
    };
  }

  updateTeamMemberRole(staffId: string, newRole: string) {
    const staff = this.mockStaff.find(s => s.id === staffId);
    if (!staff) {
      throw new NotFoundException('Không tìm thấy thành viên cần cập nhật.');
    }
    staff.role = newRole;
    return {
      id: staff.id,
      fullName: staff.fullName,
      position: staff.role
    };
  }

  removeTeamMember(staffId: string) {
    const staff = this.mockStaff.find(s => s.id === staffId);
    if (!staff) {
      throw new NotFoundException('Không tìm thấy thành viên trong team.');
    }
    staff.teamId = null;
    this.mockTeamMembers = this.mockTeamMembers.filter(tm => tm.staffId !== staffId);
    return { success: true };
  }
}
