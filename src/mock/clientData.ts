export interface ClientDecisionMaker {
  name: string;
  role: string;
  authority: 'Veto Power' | 'Executor' | 'Reviewer';
  initials: string;
}

export interface ClientTimelineEvent {
  date: string;
  title: string;
  type: 'call' | 'report' | 'agreement' | 'meeting';
  time?: string;
  description: string;
}

export interface ClientOwnedAsset {
  id: string;
  name: string;
  type: string;
  category: 'Bất động sản' | 'Cơ sở Hạ tầng' | 'Chỉ số Chứng khoán' | 'Quỹ Đầu tư' | 'Tiền mặt';
  value: number;
  yieldPct: number;
  description?: string;
}

export interface ClientEntity {
  id: string;
  name: string;
  category: string;
  description: string;
  value: string;
  statusText?: string;
}

export interface ClientLegalDoc {
  id: string;
  name: string;
  category: 'Hợp đồng' | 'Định danh' | 'Pháp lý DN' | 'Địa chỉ' | 'Báo cáo';
  expiryDate: string; // "—" or "DD/MM/YYYY"
  status: 'Đã xác minh' | 'Sắp hết hạn' | 'Đang xử lý';
}

export interface AssociatedEntity {
  name: string;
  role: string;
  status?: string;
}

export interface ClientData {
  id: string; // e.g. "vinh-thinh", "elysium", "phi-long"
  name: string;
  code: string;
  clientCode?: string;
  taxCode?: string;
  tax_code?: string;
  segment: 'ULTRA HIGH NET WORTH' | 'HIGH NET WORTH' | 'FAMILY OFFICE' | 'CORPORATE TRUST';
  description: string;
  aum: number;
  aumFormatted: string;
  aumGrowthPct: number;
  
  // Strategic Asset Allocation
  allocation: {
    realEstate: number; // in %
    equities: number;
    privateDebt: number;
    alternatives: number;
    liquidity: number;
  };
  allocationDetails?: {
    category: string;
    percentage: number;
    color: string;
  }[];

  // Indicators
  systemicRisk: 'Thấp' | 'Trung Bình' | 'Cao' | 'Tối Thiểu';
  liquidity30Days: string;
  targetVolatility: string;
  riskSliderPosition: number; // 0 (Conservative) to 100 (Aggressive)
  riskText: string;

  // Decision Structure
  decisionMakers: ClientDecisionMaker[];
  strategicGoals: string;
  governanceScore: number; // out of 10.0
  governanceScoreDesc: string;
  riskAppetiteLabel: string; // e.g., "Bảo thủ (Conservative)" or "Tăng trưởng mạnh"

  // Sub-Entities
  subEntities: ClientEntity[];
  governanceNote?: string;

  // Interaction Timeline
  timeline: ClientTimelineEvent[];

  // Owned Assets catalog
  ownedAssets: ClientOwnedAsset[];

  // Legal Profile
  legalProfile: {
    avatarUrl?: string; // or stylized representation
    managerName: string;
    birthdate: string;
    verificationStatus: string; // "Đã xác minh (KYC Lvl 3)", etc.
    associatedEntities: AssociatedEntity[];
    documents: ClientLegalDoc[];
    compliancePct: number;
  };
}

export const mockClients: ClientData[] = [
  {
    id: 'vinh-thinh',
    name: 'Tập đoàn Vĩnh Thịnh',
    code: 'VH-992-G',
    segment: 'ULTRA HIGH NET WORTH',
    description: 'Phân khúc khách hàng tổ chức đa ngành. Trọng tâm đầu tư vào bất động sản cao cấp, hạ tầng năng lượng sạch và quỹ đầu tư mạo hiểm công nghệ cao.',
    aum: 412850000,
    aumFormatted: '$412,850,000',
    aumGrowthPct: 12.4,
    allocation: {
      realEstate: 40,
      equities: 25,
      privateDebt: 15,
      alternatives: 12,
      liquidity: 8
    },
    allocationDetails: [
      { category: 'REAL ESTATE', percentage: 40, color: 'bg-teal-500' },
      { category: 'EQUITIES', percentage: 25, color: 'bg-emerald-500' },
      { category: 'PRIVATE DEBT', percentage: 15, color: 'bg-blue-500' },
      { category: 'ALTERNATIVES', percentage: 12, color: 'bg-amber-500' },
      { category: 'LIQUIDITY', percentage: 8, color: 'bg-slate-400' }
    ],
    systemicRisk: 'Trung Bình',
    liquidity30Days: '14.2M',
    targetVolatility: '±8.5%',
    riskSliderPosition: 80,
    riskText: 'Danh mục hiện tại đang nghiêng về tăng trưởng mạnh.',
    decisionMakers: [
      { name: 'Nguyễn Lâm', role: 'Chủ tịch Hội đồng', authority: 'Veto Power', initials: 'NL' },
      { name: 'Trần Hoàng', role: 'Giám đốc Tài chính', authority: 'Executor', initials: 'TH' },
      { name: 'Phan Văn', role: 'Cố vấn Pháp lý', authority: 'Reviewer', initials: 'PV' }
    ],
    strategicGoals: 'Tập trung tích lũy tài sản dài hạn thông qua hạ tầng năng lượng tái tạo, bảo toàn thanh khoản ngắn hạn và phát triển các sản phẩm vốn tư nhân.',
    governanceScore: 8.8,
    governanceScoreDesc: 'Quy trình kiểm soát chất lượng chuẩn ISO với phản hồi nhanh chóng từ Ban Giám Đốc hành động.',
    riskAppetiteLabel: 'Tăng trưởng (Growth-oriented)',
    subEntities: [
      { id: 'E1', name: 'V-Holdings Realty LLC', category: 'Bất động sản', description: 'Đơn vị phát triển quỹ đất thương phẩm tại các khu đô thị vệ tinh phía Nam.', value: '$180M Thẩm định' },
      { id: 'E2', name: 'V-Energy Solar Farm', category: 'Năng lượng sạch', description: 'Cơ sở điện mặt trời hòa lưới quốc gia công suất 50MWp.', value: '$84M Tài sản ròng' },
      { id: 'E3', name: 'V-Capital Fund SG', category: 'Quỹ Private Equity', description: 'Quỹ chuyên phân bổ mạo hiểm công nghệ cao và sinh học Singapore.', value: '$120M Vốn ủy thác' }
    ],
    timeline: [
      { date: 'Hôm nay', time: '14:20', title: 'Cuộc gọi định kỳ hàng quý', type: 'call', description: 'Thảo luận về việc điều chỉnh tỷ trọng bất động sản trong bối cảnh mặt bằng lãi suất mới giảm nhẹ.' },
      { date: '12 Tháng 10, 2023', title: 'Gửi báo cáo phân tích rủi ro', type: 'report', description: 'Đã gửi tài liệu phân tích rủi ro tập trung vào các dự án hạ tầng truyền tải điện khu vực Tây Nguyên.' },
      { date: '05 Tháng 10, 2023', title: 'Ký kết uỷ thác đầu tư mới', type: 'agreement', description: 'Gia hạn và gia tăng hợp đồng uỷ thác danh mục đầu tư mạo hiểm V-Capital thêm 5 năm.' },
      { date: '28 Tháng 9, 2023', title: 'Họp trực tiếp tại trụ sở', type: 'meeting', description: 'Gặp mặt trực tiếp CEO Nguyễn Lâm bàn về phương án mở rộng danh mục cổ phiếu blue-chip và ETF quốc tế.' }
    ],
    ownedAssets: [
      { id: 'A1', name: 'The Grand Marina Saigon', type: 'Khu phức hợp căn hộ hạng sang', category: 'Bất động sản', value: 125000000, yieldPct: 8.2, description: 'Phân bổ trọng yếu trong danh mục BĐS dòng tiền.' },
      { id: 'A2', name: 'V-Energy Solar Farm', type: 'Năng lượng tái tạo - Bình Thuận', category: 'Cơ sở Hạ tầng', value: 84300000, yieldPct: 15.7, description: 'Dự án thu nhập ổn định bảo lãnh bằng hợp đồng mua điện FIT2.' },
      { id: 'A3', name: 'Global Blue Chip ETF', type: 'Danh mục 50 công ty hàng đầu toàn cầu', category: 'Chỉ số Chứng khoán', value: 62150000, yieldPct: -2.4, description: 'Thực hiện phòng hộ chỉ số trong giai đoạn thị trường cơ cấu.' }
    ],
    legalProfile: {
      managerName: 'Nguyễn Quốc Lâm',
      birthdate: '15 / 09 / 1970',
      verificationStatus: 'Đã xác minh (KYC Lvl 3)',
      compliancePct: 90,
      associatedEntities: [
        { name: 'V-Holdings Corporation Ltd.', role: 'Chủ sở hữu hưởng lợi (UBO)' },
        { name: 'V-Capital Fund SPV', role: 'Đại diện được ủy thác' },
        { name: 'YKVN Law Firm', role: 'Trọng tài tư vấn pháp lý' }
      ],
      documents: [
        { id: 'D1', name: 'Giấy phép Đăng ký Kinh doanh V-Holdings', category: 'Pháp lý DN', expiryDate: '12/10/2035', status: 'Đã xác minh' },
        { id: 'D2', name: 'Điều lệ hoạt động và Phân nhiệm hội đồng', category: 'Pháp lý DN', expiryDate: '—', status: 'Đã xác minh' },
        { id: 'D3', name: 'Hợp đồng Ủy thác Private Banking (VH-992)', category: 'Hợp đồng', expiryDate: '15/09/2026', status: 'Đã xác minh' },
        { id: 'D4', name: 'Căn cước công dân người đại diện pháp luật', category: 'Định danh', expiryDate: '15/03/2028', status: 'Đã xác minh' }
      ]
    }
  },
  {
    id: 'elysium',
    name: 'Gia tộc Vĩnh Cửu (Elysium)',
    code: 'FO-777-E',
    segment: 'FAMILY OFFICE',
    description: 'Văn phòng quản lý tài sản đơn gia tộc (Single Family Office). Quản lý khối tài sản truyền đời của gia tộc lâu đời hoạt động sản xuất, vận tải biển và khai khoáng.',
    aum: 1420000000,
    aumFormatted: '$1.42B',
    aumGrowthPct: 8.4,
    allocation: {
      realEstate: 55,
      equities: 30,
      privateDebt: 0,
      alternatives: 0,
      liquidity: 15
    },
    allocationDetails: [
      { category: 'REAL ESTATE', percentage: 55, color: 'bg-teal-500' },
      { category: 'EQUITIES', percentage: 30, color: 'bg-emerald-500' },
      { category: 'LIQUIDITY', percentage: 15, color: 'bg-slate-400' }
    ],
    systemicRisk: 'Tối Thiểu',
    liquidity30Days: '213.0M',
    targetVolatility: '±4.2%',
    riskSliderPosition: 20,
    riskText: 'Khấu vị rủi ro thấp, ưu tiên bảo toàn giá trị tài sản qua nhiều thế hệ.',
    decisionMakers: [
      { name: 'Alexander Vĩnh Cửu', role: 'Chủ tộc (Head of Family)', authority: 'Veto Power', initials: 'AC' },
      { name: 'Elena Vĩnh Cửu', role: 'Trưởng ban Tài sản gia tộc', authority: 'Executor', initials: 'EC' },
      { name: 'Marcus Trương', role: 'Tổng Giám đốc MFO', authority: 'Executor', initials: 'MT' },
      { name: 'Hội đồng Pháp lý', role: 'Hội đồng giám sát tính tuân thủ', authority: 'Reviewer', initials: 'HĐ' }
    ],
    strategicGoals: 'Bảo tồn giá trị cốt lõi qua các thế hệ, ưu tiên thanh khoản và giảm thiểu rủi ro tối đa thông qua cấu trúc thực thể pháp lý quốc tế kín kẽ.',
    governanceScore: 9.2,
    governanceScoreDesc: 'Phản hồi siêu tốc trong ma trận phê duyệt tối giản, tuân thủ kỷ luật danh mục Family Office chặt chẽ.',
    riskAppetiteLabel: 'Bảo thủ (Conservative)',
    subEntities: [
      { id: 'E10', name: 'Elysium Realty Holdings', category: 'Bất động sản', description: 'Quản lý danh mục BĐS thương mại tại các thủ đô hành chính tài chính lớn tại Châu Âu.', value: '$420M Thẩm định' },
      { id: 'E20', name: 'Eternal Trust L.P.', category: 'Quỹ tín thác', description: 'Cấu trúc thực thể trung gian phân tách quyền sở hữu và thừa kế gia tộc an toàn.', value: '$580M Tài sản' },
      { id: 'E30', name: 'Nova Ventures SG', category: 'Đầu tư mạo hiểm', description: 'Chuyên cam kết tài trợ vòng Series B các startup môi trường và công nghệ sinh học.', value: '$125M Cam kết' },
      { id: 'E40', name: 'Azure Maritime LLC', category: 'Phong cách sống', description: 'Sở hữu và khai thác đội siêu du thuyền cá nhân, chuyên cơ phi đoàn Elysium.', value: '$85M Định giá' }
    ],
    governanceNote: 'Gia tộc đang cân nhắc mở rộng danh mục vào thị trường Châu Á - Thái Bình Dương trong Q4.',
    timeline: [
      { date: '10 Tháng 11, 2025', title: 'Kế hoạch chuyển đổi tài chính mới', type: 'meeting', description: 'Quyết thảo kế hoạch tăng phân bổ dòng tiền châu Á thêm 5% thông qua thành lập đơn vị tín thác mới.' },
      { date: '15 Tháng 9, 2025', title: 'Gửi báo cáo hiệu quả quản trị tài sản', type: 'report', description: 'Đã phát hành báo cáo kiểm toán bảo toàn vốn tài lộc 10 năm qua và đối chuẩn mục tiêu lạm phát.' },
      { date: '10 Tháng 7, 2025', title: 'Cuộc gọi thường niên với Alexander', type: 'call', description: 'Thống nhất hướng xử lý cấu trúc thừa kế tại Thụy Sĩ nhằm giảm thiểu thuế chồng chéo.' }
    ],
    ownedAssets: [
      { id: 'A11', name: 'London Commercial Office Block', type: 'Cao ốc văn phòng hạng A Canary Wharf', category: 'Bất động sản', value: 420000000, yieldPct: 5.4, description: 'Tài sản phòng thủ có hợp đồng thuê dài hạn ròng (triple net lease).' },
      { id: 'A12', name: 'Global Maritime Trade Index Fund', type: 'Danh mục quỹ đầu tư vận tải biển & cảng sâu', category: 'Quỹ Đầu tư', value: 310000000, yieldPct: 9.8, description: 'Phù hợp định hướng cốt lõi lâu năm của dòng tộc.' },
      { id: 'A13', name: 'Vanguard Treasury Bonds ETF', type: 'Trái phiếu chính phủ an toàn tuyệt đối', category: 'Tiền mặt', value: 150000000, yieldPct: 4.1, description: 'Gốc thanh khoản phòng thủ khẩn cấp cực cao.' }
    ],
    legalProfile: {
      managerName: 'Alexander Vĩnh Cửu',
      birthdate: '30 / 11 / 1958',
      verificationStatus: 'Đã xác minh định cư nước ngoài Lvl 4',
      compliancePct: 98,
      associatedEntities: [
        { name: 'Elysium Global Multi-Family Office Inc.', role: 'Cơ quan kiểm soát cao nhất' },
        { name: 'Eternal Trust Limited Liability Partnership', role: 'Đơn vị bảo tài' },
        { name: 'Ban cố vấn thuế gia tộc', role: 'Bộ phận chuyên môn độc lập' }
      ],
      documents: [
        { id: 'D10', name: 'Điều lệ Tín thác Eternal Trust (Trust Deed)', category: 'Pháp lý DN', expiryDate: '—', status: 'Đã xác minh' },
        { id: 'D20', name: 'Sắc lệnh Hoàng gia & Luật gia tộc Thẩm duyệt', category: 'Pháp lý DN', expiryDate: '—', status: 'Đã xác minh' },
        { id: 'D30', name: 'Bản khai định danh UBO của Chủ tộc Alexander', category: 'Định danh', expiryDate: '24/11/2030', status: 'Đã xác minh' },
        { id: 'D40', name: 'Giấy phép Sở hữu Đội du thuyền Azure Maritime', category: 'Pháp lý DN', expiryDate: '15/09/2028', status: 'Đã xác minh' }
      ]
    }
  },
  {
    id: 'phi-long',
    name: 'Nguyễn Phi Long',
    code: 'PB-992-X10',
    segment: 'HIGH NET WORTH',
    description: 'Chủ doanh nghiệp sản xuất phần mềm và giải pháp công nghiệp thông minh. Có nhu cầu tối ưu hóa lợi nhuận đầu tư cá nhân và thiết lập quỹ tín thác gia đình.',
    aum: 18500000,
    aumFormatted: '$18,500,000',
    aumGrowthPct: 15.6,
    allocation: {
      realEstate: 30,
      equities: 40,
      privateDebt: 10,
      alternatives: 10,
      liquidity: 10
    },
    allocationDetails: [
      { category: 'EQUITIES', percentage: 40, color: 'bg-emerald-500' },
      { category: 'REAL ESTATE', percentage: 30, color: 'bg-teal-500' },
      { category: 'PRIVATE DEBT', percentage: 10, color: 'bg-blue-500' },
      { category: 'ALTERNATIVES', percentage: 10, color: 'bg-amber-500' },
      { category: 'LIQUIDITY', percentage: 10, color: 'bg-slate-400' }
    ],
    systemicRisk: 'Cao',
    liquidity30Days: '1.85M',
    targetVolatility: '±12.0%',
    riskSliderPosition: 75,
    riskText: 'Khấu vị rủi ro năng động, sẵn sàng chấp nhận dao động thị trường ngắn hạn.',
    decisionMakers: [
      { name: 'Nguyễn Phi Long', role: 'Chủ sở hữu duy nhất', authority: 'Veto Power', initials: 'PL' }
    ],
    strategicGoals: 'Tối đa hóa tốc độ tăng trưởng quy mô tài sản trong 5 năm tới thông qua cổ phiếu công nghệ, kết hợp phân bổ 30% vào bất động sản nhà ở tạo tiền và đảm bảo tính độc lập tối đa.',
    governanceScore: 9.5,
    governanceScoreDesc: 'Tự ra quyết định tức thì, không qua hội đồng trung gian, tốc độ khởi động đầu tư nhanh.',
    riskAppetiteLabel: 'Tăng trưởng mạnh (Aggressive)',
    subEntities: [
      { id: 'E100', name: 'NP Long Family Trust', category: 'Quỹ Tín thác', description: 'Đơn vị nhận chuyển giao tài sản và phân chia tương lai.', value: '$8.5M Thẩm định' },
      { id: 'E101', name: 'Alpha Strategic Capital Ltd.', category: 'Doanh nghiệp sở hữu', description: 'Phương tiện đầu tư gián tiếp do anh Long nắm giữ 100% cổ phần.', value: '$10.0M Giá trị' }
    ],
    timeline: [
      { date: '15 Ngày trước', title: 'Cân nhắc tái cơ cấu danh mục', type: 'call', description: 'Thảo luận với Chuyên viên phân tích về xu hướng dịch chuyển từ cổ phiếu bán dẫn sang trái phiếu bảo đảm.' },
      { date: '30 Tháng 8, 2025', title: 'Ký quỹ tài sản phát hành thẻ đặc quyền', type: 'agreement', description: 'Hoàn thành hồ sơ phong tỏa danh mục cam kết nhận Đặc quyền Private Client Premium.' }
    ],
    ownedAssets: [
      { id: 'A21', name: 'Penhouse Serenity Sky Villas', type: 'Căn hộ tầng mái Quận 3, TP.HCM', category: 'Bất động sản', value: 5500000, yieldPct: 6.5, description: 'Sở hữu cá nhân dài hạn làm tài sản cốt lõi tại Việt Nam.' },
      { id: 'A22', name: 'Tech Titan Growth Portfolio', type: 'Cổ phiếu công nghệ cao Hoa Kỳ (Nasdaq)', category: 'Chỉ số Chứng khoán', value: 8000000, yieldPct: 22.4, description: 'Động cơ thúc đẩy tăng trưởng chính cho toàn bộ AUM.' },
      { id: 'A23', name: 'Bảo chứng nợ doanh nghiệp V-Group', type: 'Trái phiếu rủi ro trung bình sinh lợi cao', category: 'Cơ sở Hạ tầng', value: 5000000, yieldPct: 10.5, description: 'Dòng tiền sinh lợi bổ trợ trả lãi định kỳ hằng tháng.' }
    ],
    legalProfile: {
      managerName: 'Nguyễn Phi Long',
      birthdate: '12 / 04 / 1978',
      verificationStatus: 'Đã xác minh (KYC Lvl 3)',
      compliancePct: 85,
      associatedEntities: [
        { name: 'Alpha Strategic Capital Ltd.', role: 'Chủ sở hữu hưởng lợi (UBO)', status: 'Chủ sở hữu hưởng lợi (UBO)' },
        { name: 'NP Long Family Trust', role: 'Người thụ hưởng chính', status: 'Người thụ hưởng chính' },
        { name: 'Horizon Ventures Asia', role: 'Cố vấn pháp lý (Đã ngưng)', status: 'Cố vấn pháp lý (Đã ngưng)' }
      ],
      documents: [
        { id: 'LD1', name: 'Hợp đồng Mở tài khoản (Private Banking)', category: 'Hợp đồng', expiryDate: '—', status: 'Đã xác minh' },
        { id: 'LD2', name: 'Căn cước công dân (001298412XXX)', category: 'Định danh', expiryDate: '15/09/2023', status: 'Sắp hết hạn' },
        { id: 'LD3', name: 'Giấy phép thành lập Alpha Strategic', category: 'Pháp lý DN', expiryDate: '12/10/2030', status: 'Đang xử lý' },
        { id: 'LD4', name: 'Xác nhận cư trú (Tạm trú dài hạn)', category: 'Địa chỉ', expiryDate: '20/12/2024', status: 'Đã xác minh' }
      ]
    }
  }
];
