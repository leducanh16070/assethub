// src/services/PowerRankingService.ts

export interface PowerRanking {
  name: string;
  type: 'individual' | 'institution';
  ownershipPercentage: number;
  position: string;
  powerRank: number;
  reasons: string[];
}

export interface DecisionMaker {
  name: string;
  position: string;
  role: 'primary_decision_maker' | 'secondary_decision_maker' | 'authorized_delegate';
  ownershipPercentage: number;
  rank: number;
  reasons: string[];
}

export interface Owner {
  name: string;
  type: 'individual' | 'institution';
  totalIndirectOwnership: number;
  isUbo: boolean;
  notes: string;
}

export class PowerRankingService {
  
  private static getPositionPriority(position: string): number {
    const p = (position || '').toLowerCase();
    if (
      p.includes('chủ tịch') || 
      p.includes('chủ tộc') || 
      p.includes('head of family') || 
      p.includes('tộc trưởng') || 
      p.includes('sáng lập')
    ) {
      return 5;
    }
    if (
      p.includes('ceo') || 
      p.includes('tổng giám đốc') || 
      p.includes('director') || 
      p.includes('giám đốc điều hành')
    ) {
      return 4;
    }
    if (
      p.includes('giám đốc') || 
      p.includes('trưởng ban') || 
      p.includes('cố vấn tài chính')
    ) {
      return 3;
    }
    if (
      p.includes('trưởng phòng') || 
      p.includes('phó phòng') || 
      p.includes('manager')
    ) {
      return 2;
    }
    if (
      p.includes('cố vấn') || 
      p.includes('nhân viên') || 
      p.includes('chuyên viên') || 
      p.includes('cổ đông')
    ) {
      return 1;
    }
    return 0;
  }

  // Pre-configured custom profile presets for seamless UX on initial seeds
  private static getMockClientDetails(clientId: string) {
    if (clientId === 'vinh-thinh') {
      return {
        representatives: [
          { fullName: 'Nguyễn Quốc Lâm', position: 'Chủ tịch HĐQT', isPrimaryDecisionMaker: true },
          { fullName: 'Trần Hoàng', position: 'Giám đốc Tài chính', isPrimaryDecisionMaker: false },
          { fullName: 'Phan Văn', position: 'Cố vấn Pháp lý', isPrimaryDecisionMaker: false }
        ],
        majorShareholders: [
          { shareholderName: 'Nguyễn Quốc Lâm', ownershipPercentage: 45, type: 'individual' },
          { shareholderName: 'V-Holdings Realty LLC', ownershipPercentage: 35, type: 'institution' },
          { shareholderName: 'Trần Hoàng', ownershipPercentage: 15, type: 'individual' },
          { shareholderName: 'Phan Văn', ownershipPercentage: 5, type: 'individual' }
        ]
      };
    }
    if (clientId === 'elysium' || clientId === 'gia-toc-vinh-cuu---elysium-' || clientId === 'gia-toc-vinh-cuu') {
      return {
        representatives: [
          { fullName: 'Alexander Vĩnh Cửu', position: 'Chủ tộc (Head of Family)', isPrimaryDecisionMaker: true },
          { fullName: 'Elena Vĩnh Cửu', position: 'Trưởng ban Tài sản gia tộc', isPrimaryDecisionMaker: false },
          { fullName: 'Marcus Trương', position: 'Tổng Giám đốc MFO', isPrimaryDecisionMaker: false }
        ],
        majorShareholders: [
          { shareholderName: 'Alexander Vĩnh Cửu', ownershipPercentage: 60, type: 'individual' },
          { shareholderName: 'Elena Vĩnh Cửu', ownershipPercentage: 25, type: 'individual' },
          { shareholderName: 'Eternal Trust L.P.', ownershipPercentage: 10, type: 'institution' },
          { shareholderName: 'Marcus Trương', ownershipPercentage: 5, type: 'individual' }
        ]
      };
    }
    if (clientId === 'phi-long') {
      return {
        representatives: [
          { fullName: 'Trịnh Phi Long', position: 'Chủ tịch Sáng lập', isPrimaryDecisionMaker: true },
          { fullName: 'Trịnh Phi Hùng', position: 'CEO', isPrimaryDecisionMaker: false }
        ],
        majorShareholders: [
          { shareholderName: 'Trịnh Phi Long', ownershipPercentage: 70, type: 'individual' },
          { shareholderName: 'Trịnh Phi Hùng', ownershipPercentage: 20, type: 'individual' },
          { shareholderName: 'Công ty Cổ phần Vận tải Phi Long', ownershipPercentage: 10, type: 'institution' }
        ]
      };
    }
    return null;
  }

  /**
   * Helper to resolve merged persons (representing both shareholder stakes & executive positions)
   */
  private static getMergedPersons(clientObj: any): { name: string; position: string; ownershipPercentage: number; type: 'individual' | 'institution' }[] {
    const list: { name: string; position: string; ownershipPercentage: number; type: 'individual' | 'institution' }[] = [];
    const premade = this.getMockClientDetails(clientObj.id);

    const targetReps = clientObj.representatives?.length > 0 ? clientObj.representatives : (premade?.representatives || []);
    const targetShs = clientObj.majorShareholders?.length > 0 ? clientObj.majorShareholders : (premade?.majorShareholders || []);

    const processedShareholders = new Set<string>();

    // Process all major shareholders first
    targetShs.forEach((sh: any) => {
      const shName = sh.shareholderName || sh.name;
      const pct = parseFloat(sh.ownershipPercentage) || 0;
      const shType = sh.type || (shName.toLowerCase().includes('llc') || shName.toLowerCase().includes('l.p.') || shName.toLowerCase().includes('tập đoàn') || shName.toLowerCase().includes('công ty') || shName.toLowerCase().includes('vĩnh cửu') ? 'institution' : 'individual');

      // Attempt matching representing corporate officer with direct matching
      const matchingRep = targetReps.find((r: any) => 
        (r.fullName || r.name || '').toLowerCase().trim() === shName.toLowerCase().trim() ||
        (r.fullName || r.name || '').toLowerCase().trim().includes(shName.toLowerCase().trim()) ||
        shName.toLowerCase().trim().includes((r.fullName || r.name || '').toLowerCase().trim())
      );

      list.push({
        name: shName,
        position: matchingRep ? matchingRep.position : 'Cổ đông sở hữu',
        ownershipPercentage: pct,
        type: shType as 'individual' | 'institution'
      });

      processedShareholders.add(shName.toLowerCase().trim());
    });

    // Capture representatives who do not hold explicit equity shares of record
    targetReps.forEach((rep: any) => {
      const repName = rep.fullName || rep.name;
      const repKey = repName.toLowerCase().trim();
      if (!processedShareholders.has(repKey)) {
        list.push({
          name: repName,
          position: rep.position || 'Đại diện ủy ban',
          ownershipPercentage: 0,
          type: 'individual'
        });
      }
    });

    return list;
  }

  /**
   * CẤU TRÚC SỞ HỮU (getOwnershipPowerRanking):
   * - Người có cổ phần lớn nhất được xem là người có quyền lực cao nhất.
   * - Nếu bằng cổ phần, so sánh chức vụ (Chủ tịch > CEO > Giám đốc > Trưởng phòng > Nhân viên).
   */
  public static async getOwnershipPowerRanking(clientObj: any): Promise<PowerRanking[]> {
    const persons = this.getMergedPersons(clientObj);

    // Apply strict ownership sorting rules
    const sorted = [...persons].sort((a, b) => {
      if (b.ownershipPercentage !== a.ownershipPercentage) {
        return b.ownershipPercentage - a.ownershipPercentage; // Higher equity wins
      }
      // Draw breaker: resolve through office seniority
      const prioB = this.getPositionPriority(b.position);
      const prioA = this.getPositionPriority(a.position);
      if (prioB !== prioA) {
        return prioB - prioA;
      }
      return a.name.localeCompare(b.name);
    });

    return sorted.map((p, idx) => {
      const reasons: string[] = [];
      if (p.ownershipPercentage > 25) {
        reasons.push(`Nắm giữ cổ phần lớn chi phối cấu trúc (${p.ownershipPercentage}%)`);
      } else if (p.ownershipPercentage > 0) {
        reasons.push(`Nắm giữ cổ phần trực tiếp tỷ lệ ${p.ownershipPercentage}%`);
      }

      const priority = this.getPositionPriority(p.position);
      if (priority >= 4) {
        reasons.push(`Giữ trọng trách điều hành then chốt: ${p.position}`);
      } else if (p.position !== 'Cổ đông sở hữu') {
        reasons.push(`Đảm nhiệm chức vụ chuyên môn: ${p.position}`);
      }

      if (idx === 0) {
        reasons.push('Đứng đầu cấu trúc sở hữu tài sản & quyền kiểm soát tối cao');
      }

      return {
        name: p.name,
        type: p.type,
        ownershipPercentage: p.ownershipPercentage,
        position: p.position,
        powerRank: idx + 1,
        reasons
      };
    });
  }

  /**
   * CẤU TRÚC RA QUYẾT ĐỊNH (getDecisionMaker):
   * - Ưu tiên dựa trên chức vụ trước (ai cao nhất sẽ quyết định).
   * - Nếu chức vụ bằng nhau, so sánh cổ phần (ai nhiều hơn sẽ quyết định).
   */
  public static async getDecisionMaker(clientObj: any): Promise<DecisionMaker[]> {
    const persons = this.getMergedPersons(clientObj);

    // Sort matching executive decision weight first
    const sorted = [...persons].sort((a, b) => {
      const prioB = this.getPositionPriority(b.position);
      const prioA = this.getPositionPriority(a.position);
      if (prioB !== prioA) {
        return prioB - prioA; // Higher executive hierarchy wins
      }
      if (b.ownershipPercentage !== a.ownershipPercentage) {
        return b.ownershipPercentage - a.ownershipPercentage; // Tie breaker: larger stake controls
      }
      return a.name.localeCompare(b.name);
    });

    return sorted.map((p, idx) => {
      let role: 'primary_decision_maker' | 'secondary_decision_maker' | 'authorized_delegate' = 'authorized_delegate';
      const reasons: string[] = [];

      const priority = this.getPositionPriority(p.position);

      if (idx === 0) {
        role = 'primary_decision_maker';
        reasons.push(`Người quyết định chính dựa trên thứ bậc chức vụ cao nhất (${p.position})`);
        if (p.ownershipPercentage > 0) {
          reasons.push(`Nắm quyền phủ quyết tối cao với tỷ lệ cổ phần bổ trợ ${p.ownershipPercentage}%`);
        }
      } else if (idx === 1) {
        role = 'secondary_decision_maker';
        reasons.push(`Người quyết định phụ / Phê duyệt dự phòng liên đới: ${p.position}`);
        if (p.ownershipPercentage > 0) {
          reasons.push(`Cổ đông đồng sở hữu với cổ phần đóng góp ${p.ownershipPercentage}%`);
        }
      } else {
        role = 'authorized_delegate';
        reasons.push(`Đơn vị ủy quyền hành động trực tiếp hoặc phục vụ vai trò cố vấn chuyên biệt`);
      }

      return {
        name: p.name,
        position: p.position,
        role,
        ownershipPercentage: p.ownershipPercentage,
        rank: idx + 1,
        reasons
      };
    });
  }

  /**
   * NGƯỜI SỞ HỮU HƯỞNG LỢI CUỐI CÙNG - UBO (getUltimateBeneficialOwner):
   * - Xác định cá nhân tối thượng sở hữu hoặc kiểm soát hoạt động (tỷ lệ sở hữu gián tiếp/trực tiếp >= 25% hoặc veto power).
   */
  public static async getUltimateBeneficialOwner(clientObj: any): Promise<Owner> {
    const persons = this.getMergedPersons(clientObj);

    // Filter individuals only, as an UBO must strictly be a physical person/individual
    const individuals = persons.filter(p => p.type === 'individual');

    // Find highest individual based on ownership and boss priority
    const uboCand = [...individuals].sort((a, b) => {
      if (b.ownershipPercentage !== a.ownershipPercentage) {
        return b.ownershipPercentage - a.ownershipPercentage;
      }
      return this.getPositionPriority(b.position) - this.getPositionPriority(a.position);
    })[0];

    const finalUbo = uboCand || { name: clientObj.legalProfile?.managerName || 'Không rõ', position: 'Chủ tịch / Đại diện', ownershipPercentage: 100, type: 'individual' };

    const isUbo = finalUbo.ownershipPercentage >= 25 || this.getPositionPriority(finalUbo.position) >= 5;

    return {
      name: finalUbo.name,
      type: 'individual',
      totalIndirectOwnership: finalUbo.ownershipPercentage,
      isUbo,
      notes: isUbo 
        ? `Xác thực là Chủ sở hữu hưởng lợi cuối cùng (UBO) do nắm giữ ${finalUbo.ownershipPercentage}% tỷ lệ thụ hưởng trực tiếp và giữ chức vụ ${finalUbo.position}.`
        : `Người đại diện pháp lý chính thức được ghi nhận: ${finalUbo.name} (${finalUbo.position}).`
    };
  }
}
