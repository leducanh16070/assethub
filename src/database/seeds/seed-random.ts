import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import * as crypto from 'crypto';

// Helper to calculate realistic Vietnamese business names
const orgNames = [
  'Tập đoàn Đại Phát',
  'Gia tộc Nguyễn Huỳnh (MFO)',
  'Liên minh Thịnh Vượng',
  'Công ty Cổ phần Đầu tư Hoàng Đăng',
  'Quỹ Phát triển Công nghệ Việt',
  'Tập đoàn Bất động sản An Gia',
  'Công ty Công nghệ Hạt Nhân X',
  'Quỹ Đầu tư Cát Tường'
];

const vnFirstNames = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Huỳnh', 'Hoàng', 'Phan', 'Vũ', 'Võ', 'Đỗ', 'Bùi', 'Lâm'];
const vnMiddleNames = ['Văn', 'Thị', 'Quốc', 'Minh', 'Hoàng', 'Hải', 'Thanh', 'Đức', 'Hùng', 'Phi', 'Thu', 'Ngọc'];
const vnLastNames = ['Bình', 'Hoa', 'An', 'Hùng', 'Tuấn', 'Thảo', 'Trang', 'Nam', 'Sơn', 'Mai', 'Khánh', 'Long', 'Hạnh', 'Phong', 'Lâm', 'Ngọc'];

function generateRandomName(): string {
  const f = vnFirstNames[Math.floor(Math.random() * vnFirstNames.length)];
  const m = vnMiddleNames[Math.floor(Math.random() * vnMiddleNames.length)];
  const l = vnLastNames[Math.floor(Math.random() * vnLastNames.length)];
  return `${f} ${m} ${l}`;
}

function generateTaxCode(): string {
  const isTen = Math.random() > 0.4;
  if (isTen) {
    let result = '';
    for (let i = 0; i < 10; i++) {
      result += Math.floor(Math.random() * 10);
    }
    return result;
  } else {
    let result = '';
    for (let i = 0; i < 10; i++) {
      result += Math.floor(Math.random() * 10);
    }
    result += '-';
    for (let i = 0; i < 3; i++) {
      result += Math.floor(Math.random() * 10);
    }
    return result;
  }
}

function generatePhone(): string {
  const prefixes = ['090', '091', '098', '097', '035', '086', '070'];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  let suffix = '';
  for (let i = 0; i < 7; i++) {
    suffix += Math.floor(Math.random() * 10);
  }
  return `${prefix}${suffix}`;
}

@Injectable()
export class DatabaseRandomSeeder {
  private readonly logger = new Logger(DatabaseRandomSeeder.name);

  constructor(private readonly dataSource: DataSource) {}

  async seed() {
    this.logger.log('Starting Asset Hub Database Randomized Seeding Process...');

    let staff: any[] = [];
    let staffIds: string[] = [];

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      this.logger.log('Cleaning existing database records...');
      // Clean cascade
      await queryRunner.query('TRUNCATE TABLE asset_monthly_pnl CASCADE;');
      await queryRunner.query('TRUNCATE TABLE project_assignments CASCADE;');
      await queryRunner.query('TRUNCATE TABLE projects CASCADE;');
      await queryRunner.query('TRUNCATE TABLE staff CASCADE;');
      await queryRunner.query('TRUNCATE TABLE ownership_network CASCADE;');
      await queryRunner.query('TRUNCATE TABLE asset_owners CASCADE;');
      await queryRunner.query('TRUNCATE TABLE assets CASCADE;');
      await queryRunner.query('TRUNCATE TABLE decision_making CASCADE;');
      await queryRunner.query('TRUNCATE TABLE major_shareholders CASCADE;');
      await queryRunner.query('TRUNCATE TABLE representatives CASCADE;');
      await queryRunner.query('TRUNCATE TABLE clients CASCADE;');

      const currentDate = new Date();

      // 1. Generate Clients (8 items: 5 organizations, 3 individuals)
      this.logger.log('Planning randomized Clients (8 items)...');
      const clients: any[] = [];
      const clientIds = Array.from({ length: 8 }, () => crypto.randomUUID());

      // Deterministic Client A (Tập đoàn Đại Phát - Multi-shareholders)
      clients.push({
        id: clientIds[0],
        client_code: 'CL-001',
        full_name: 'Tập đoàn Đại Phát',
        type: 'organization',
        tax_code: generateTaxCode(),
        email: 'contact@daiphatgroup.vn',
        phone: '0243888666',
        address: 'Tòa nhà Đại Phát, Duy Tân, Cầu Giấy, Hà Nội',
        industry: 'Bất động sản & Tài chính',
        notes: 'Khách hàng chiến lược có nhiều cổ đông thành viên kiểm soát.',
        status: 'active',
        created_at: currentDate,
        updated_at: currentDate
      });

      // Deterministic Client B (Gia tộc Nguyễn Huỳnh - Equal position priority, different shares)
      clients.push({
        id: clientIds[1],
        client_code: 'CL-002',
        full_name: 'Gia tộc Nguyễn Huỳnh (MFO)',
        type: 'organization',
        tax_code: generateTaxCode(),
        email: 'office@nguyenhuynh.family',
        phone: '0287309999',
        address: 'Biệt Thự Thảo Điền, Quận 2, TP. Hồ Chí Minh',
        industry: 'Quản lý di sản gia tộc',
        notes: 'Cơ cấu ra quyết định điều hành bởi 2 người điều hành có chức vụ bằng nhau.',
        status: 'active',
        created_at: currentDate,
        updated_at: currentDate
      });

      // Deterministic Client C (Liên minh Thịnh Vượng - Equal shares, different positions)
      clients.push({
        id: clientIds[2],
        client_code: 'CL-003',
        full_name: 'Liên minh Thịnh Vượng',
        type: 'organization',
        tax_code: generateTaxCode(),
        email: 'alliance@thinhvuong.org',
        phone: '0245678999',
        address: 'Keangnam Landmark 72, Mễ Trì, Nam Từ Liêm, Hà Nội',
        industry: 'Đầu tư & Công thương',
        notes: 'Cơ cấu đồng sở hữu cân bằng 25% mỗi bên nhưng chức vụ khác nhau.',
        status: 'active',
        created_at: currentDate,
        updated_at: currentDate
      });

      // Organizations 4 & 5
      clients.push({
        id: clientIds[3],
        client_code: 'CL-004',
        full_name: 'Công ty Cổ phần Đầu tư Hoàng Đăng',
        type: 'organization',
        tax_code: generateTaxCode(),
        email: 'invest@hoangdang.com',
        phone: generatePhone(),
        address: 'Tòa nhà Royal City, Nguyễn Trãi, Thanh Xuân, Hà Nội',
        industry: 'Công nghệ & Logistics',
        notes: 'Doanh nghiệp tư nhân phụ thuộc.',
        status: 'active',
        created_at: currentDate,
        updated_at: currentDate
      });

      clients.push({
        id: clientIds[4],
        client_code: 'CL-005',
        full_name: 'Quỹ Phát triển Công nghệ Việt',
        type: 'organization',
        tax_code: generateTaxCode(),
        email: 'info@viettechfund.vn',
        phone: generatePhone(),
        address: 'Hồ Gươm Plaza, Hà Đông, Hà Nội',
        industry: 'Quỹ đầu tư mạo hiểm',
        notes: 'Tập trung đầu tư hạ tầng thông tin.',
        status: 'active',
        created_at: currentDate,
        updated_at: currentDate
      });

      // Individuals 6, 7 & 8
      const indNames = ['Trần Văn Bình', 'Lê Minh Tuấn', 'Phạm Hoàng Gia'];
      for (let i = 5; i < 8; i++) {
        clients.push({
          id: clientIds[i],
          client_code: `CL-00${i + 1}`,
          full_name: indNames[i - 5],
          type: 'individual',
          tax_code: generateTaxCode(),
          email: `${indNames[i - 5].toLowerCase().replace(/\s/g, '')}@gmail.com`,
          phone: generatePhone(),
          address: 'Khu biệt thự Phú Mỹ Hưng, Quận 7, TP. HCM',
          industry: 'Đầu tư Cá nhân',
          notes: 'Khách hàng cá nhân uỷ thác có AUM lớn.',
          status: 'active',
          created_at: currentDate,
          updated_at: currentDate
        });
      }

      await queryRunner.manager.createQueryBuilder().insert().into('clients').values(clients).execute();
      this.logger.log(`✔ Inserted ${clients.length} Clients successfully.`);


      // 2. Generate Representatives (with test cases matching ranking metrics)
      this.logger.log('Planning Representatives mapped to organizations...');
      const reps: any[] = [];
      const repIds = Array.from({ length: 15 }, () => crypto.randomUUID());

      // Reps for Client A (Tập đoàn Đại Phát)
      // Trần Văn Bình: Chủ tịch HĐQT, 45% (primary decision maker, legal rep)
      reps.push({
        id: repIds[0],
        client_id: clientIds[0],
        full_name: 'Trần Văn Bình',
        position: 'Chủ tịch HĐQT',
        id_number: '001085002932',
        phone: '0912345678',
        email: 'binh.tv@daiphatgroup.vn',
        is_legal_representative: true,
        is_primary_decision_maker: true,
        created_at: currentDate
      });
      // Lê Thị Hoa: CEO, 30%
      reps.push({
        id: repIds[1],
        client_id: clientIds[0],
        full_name: 'Lê Thị Hoa',
        position: 'CEO',
        id_number: '001086001234',
        phone: '0913999888',
        email: 'hoa.lt@daiphatgroup.vn',
        is_legal_representative: false,
        is_primary_decision_maker: false,
        created_at: currentDate
      });
      // Nguyễn Văn An: Giám đốc, 25%
      reps.push({
        id: repIds[2],
        client_id: clientIds[0],
        full_name: 'Nguyễn Văn An',
        position: 'Giám đốc',
        id_number: '001089022334',
        phone: '0901234567',
        email: 'an.nv@daiphatgroup.vn',
        is_legal_representative: false,
        is_primary_decision_maker: false,
        created_at: currentDate
      });

      // Reps for Client B (Gia tộc Nguyễn Huỳnh - Equal position, different shares)
      // Nguyễn Huỳnh Sơn: Giám đốc điều hành, 40% (primary decision maker, legal rep)
      reps.push({
        id: repIds[3],
        client_id: clientIds[1],
        full_name: 'Nguyễn Huỳnh Sơn',
        position: 'Giám đốc điều hành',
        id_number: '079090001821',
        phone: '0988778899',
        email: 'son.nh@nguyenhuynh.family',
        is_legal_representative: true,
        is_primary_decision_maker: true,
        created_at: currentDate
      });
      // Huỳnh Thị Mai: Giám đốc điều hành, 20%
      reps.push({
        id: repIds[4],
        client_id: clientIds[1],
        full_name: 'Huỳnh Thị Mai',
        position: 'Giám đốc điều hành',
        id_number: '079090001825',
        phone: '0988665544',
        email: 'mai.ht@nguyenhuynh.family',
        is_legal_representative: false,
        is_primary_decision_maker: false,
        created_at: currentDate
      });

      // Reps for Client C (Liên minh Thịnh Vượng - Equal shares (25%), different positions)
      // Phạm Minh Ngọc: Chủ tịch HĐQT, 25% (primary decision maker, legal rep)
      reps.push({
        id: repIds[5],
        client_id: clientIds[2],
        full_name: 'Phạm Minh Ngọc',
        position: 'Chủ tịch HĐQT',
        id_number: '001090123567',
        phone: '0356123456',
        email: 'ngoc.pm@thinhvuong.org',
        is_legal_representative: true,
        is_primary_decision_maker: true,
        created_at: currentDate
      });
      // Hoàng Quốc Khánh: CEO, 25%
      reps.push({
        id: repIds[6],
        client_id: clientIds[2],
        full_name: 'Hoàng Quốc Khánh',
        position: 'CEO',
        id_number: '001091234567',
        phone: '0356111333',
        email: 'khanh.hq@thinhvuong.org',
        is_legal_representative: false,
        is_primary_decision_maker: false,
        created_at: currentDate
      });

      // Reps for Client D (Hoàng Đăng)
      reps.push({
        id: repIds[7],
        client_id: clientIds[3],
        full_name: 'Lê Hoàng Đăng',
        position: 'Chủ tịch HĐQT',
        id_number: '031090123999',
        phone: generatePhone(),
        email: 'dang.lh@hoangdang.com',
        is_legal_representative: true,
        is_primary_decision_maker: true,
        created_at: currentDate
      });
      reps.push({
        id: repIds[8],
        client_id: clientIds[3],
        full_name: 'Bùi Thị Hà',
        position: 'Trưởng phòng Tài vụ',
        id_number: '031090123988',
        phone: generatePhone(),
        email: 'ha.bt@hoangdang.com',
        is_legal_representative: false,
        is_primary_decision_maker: false,
        created_at: currentDate
      });

      // Reps for Client E (VietTechFund)
      reps.push({
        id: repIds[9],
        client_id: clientIds[4],
        full_name: 'Võ Minh Quân',
        position: 'Giám đốc Quỹ',
        id_number: '025091234567',
        phone: generatePhone(),
        email: 'quan.vm@viettechfund.vn',
        is_legal_representative: true,
        is_primary_decision_maker: true,
        created_at: currentDate
      });
      reps.push({
        id: repIds[10],
        client_id: clientIds[4],
        full_name: 'Phan Thị Hòa',
        position: 'Trưởng ban Kiểm soát',
        id_number: '025091234888',
        phone: generatePhone(),
        email: 'hoa.pt@viettechfund.vn',
        is_legal_representative: false,
        is_primary_decision_maker: false,
        created_at: currentDate
      });

      await queryRunner.manager.createQueryBuilder().insert().into('representatives').values(reps).execute();
      this.logger.log(`✔ Inserted ${reps.length} Representatives successfully.`);


      // 3. Generate Major Shareholders (Total ownership <= 100%)
      this.logger.log('Planning Major Shareholders...');
      const shs: any[] = [];

      // Shareholders for Client A (Trần Văn Bình 45%, Lê Thị Hoa 30%, Nguyễn Văn An 25%)
      shs.push({
        id: crypto.randomUUID(),
        client_id: clientIds[0],
        shareholder_name: 'Trần Văn Bình',
        shareholder_type: 'individual',
        ownership_percentage: 45.0,
        invested_amount: 450000000000,
        relationship_note: 'Sáng lập viên sở hữu khối di sản cốt lõi.',
        created_at: currentDate
      });
      shs.push({
        id: crypto.randomUUID(),
        client_id: clientIds[0],
        shareholder_name: 'Lê Thị Hoa',
        shareholder_type: 'individual',
        ownership_percentage: 30.0,
        invested_amount: 300000000000,
        relationship_note: 'Sáng lập viên thứ hai kiêm điều hành CEO.',
        created_at: currentDate
      });
      shs.push({
        id: crypto.randomUUID(),
        client_id: clientIds[0],
        shareholder_name: 'Nguyễn Văn An',
        shareholder_type: 'individual',
        ownership_percentage: 25.0,
        invested_amount: 250000000000,
        relationship_note: 'Thành viên đóng góp chuyên môn Giám đốc.',
        created_at: currentDate
      });

      // Shareholders for Client B (Nguyễn Huỳnh Sơn 40%, Huỳnh Thị Mai 20%, Eternal Trust 40%)
      shs.push({
        id: crypto.randomUUID(),
        client_id: clientIds[1],
        shareholder_name: 'Nguyễn Huỳnh Sơn',
        shareholder_type: 'individual',
        ownership_percentage: 40.0,
        invested_amount: 200000000000,
        relationship_note: 'Đọc vị kế hoạch phân bổ gia tộc.',
        created_at: currentDate
      });
      shs.push({
        id: crypto.randomUUID(),
        client_id: clientIds[1],
        shareholder_name: 'Huỳnh Thị Mai',
        shareholder_type: 'individual',
        ownership_percentage: 20.0,
        invested_amount: 100000000000,
        relationship_note: 'Cổ đông gia tộc thừa kế.',
        created_at: currentDate
      });
      shs.push({
        id: crypto.randomUUID(),
        client_id: clientIds[1],
        shareholder_name: 'Eternal Trust L.P.',
        shareholder_type: 'organization',
        ownership_percentage: 40.0,
        invested_amount: 200000000000,
        relationship_note: 'Quỹ uỷ thác đa quốc gia đại diện di sản.',
        created_at: currentDate
      });

      // Shareholders for Client C (Phạm Minh Ngọc 25%, Hoàng Quốc Khánh 25%, Global Equity 50%)
      shs.push({
        id: crypto.randomUUID(),
        client_id: clientIds[2],
        shareholder_name: 'Phạm Minh Ngọc',
        shareholder_type: 'individual',
        ownership_percentage: 25.0,
        invested_amount: 50000000000,
        relationship_note: 'Đại diện khối sáng lập viên thứ nhất.',
        created_at: currentDate
      });
      shs.push({
        id: crypto.randomUUID(),
        client_id: clientIds[2],
        shareholder_name: 'Hoàng Quốc Khánh',
        shareholder_type: 'individual',
        ownership_percentage: 25.0,
        invested_amount: 50000000000,
        relationship_note: 'Đại diện khối sáng lập viên thứ hai.',
        created_at: currentDate
      });
      shs.push({
        id: crypto.randomUUID(),
        client_id: clientIds[2],
        shareholder_name: 'Global Equity Partners Inc.',
        shareholder_type: 'organization',
        ownership_percentage: 50.0,
        invested_amount: 100000000000,
        relationship_note: 'Nhà đầu tư tổ chức nước ngoài.',
        created_at: currentDate
      });

      // Shareholders for Client D (Hoàng Đăng)
      shs.push({
        id: crypto.randomUUID(),
        client_id: clientIds[3],
        shareholder_name: 'Lê Hoàng Đăng',
        shareholder_type: 'individual',
        ownership_percentage: 85.0,
        invested_amount: 170000000000,
        relationship_note: 'Chi phối đa số tuyệt đối tài sản.',
        created_at: currentDate
      });
      shs.push({
        id: crypto.randomUUID(),
        client_id: clientIds[3],
        shareholder_name: 'Tập đoàn Đại Phát',
        shareholder_type: 'organization',
        ownership_percentage: 15.0,
        invested_amount: 30000000000,
        relationship_note: 'Góp vốn liên kết chéo hữu cơ.',
        created_at: currentDate
      });

      // Shareholders for Client E (VietTechFund)
      shs.push({
        id: crypto.randomUUID(),
        client_id: clientIds[4],
        shareholder_name: 'Chính phủ Việt Nam (VIF)',
        shareholder_type: 'organization',
        ownership_percentage: 70.0,
        invested_amount: 210000000000,
        relationship_note: 'Vốn ngân sách nhà nước uỷ quy hoạch.',
        created_at: currentDate
      });
      shs.push({
        id: crypto.randomUUID(),
        client_id: clientIds[4],
        shareholder_name: 'Võ Minh Quân',
        shareholder_type: 'individual',
        ownership_percentage: 30.0,
        invested_amount: 90000000000,
        relationship_note: 'Đơn vị quản lý điều hành gốc.',
        created_at: currentDate
      });

      await queryRunner.manager.createQueryBuilder().insert().into('major_shareholders').values(shs).execute();
      this.logger.log(`✔ Inserted ${shs.length} Major Shareholders successfully.`);


      // 4. Generate Decision Making structures (all 5 organization clients)
      this.logger.log('Planning Decision Making panels...');
      const dm: any[] = [];

      // DM for Client A (board, limit 150B)
      dm.push({
        id: crypto.randomUUID(),
        client_id: clientIds[0],
        structure_type: 'board',
        primary_decision_maker_id: repIds[0], // Trần Văn Bình
        secondary_decision_maker_id: repIds[1], // Lê Thị Hoa
        approval_limit: 150000000000.0,
        requires_board_approval: true,
        requires_shareholder_approval: false,
        voting_threshold: 65.0,
        notes: 'Phê chuẩn tất cả dự án hạ tầng và bất động sản thông qua đa số biểu quyết HĐQT.',
        effective_date: currentDate
      });

      // DM for Client B (family, limit 200B)
      dm.push({
        id: crypto.randomUUID(),
        client_id: clientIds[1],
        structure_type: 'family',
        primary_decision_maker_id: repIds[3], // Nguyễn Huỳnh Sơn
        secondary_decision_maker_id: repIds[4], // Huỳnh Thị Mai
        approval_limit: 200000000000.0,
        requires_board_approval: false,
        requires_shareholder_approval: true,
        voting_threshold: 75.0,
        notes: 'Ý kiến đa số từ tất cả thành viên gia tộc Nguyễn Huỳnh.',
        effective_date: currentDate
      });

      // DM for Client C (committee, limit 100B)
      dm.push({
        id: crypto.randomUUID(),
        client_id: clientIds[2],
        structure_type: 'committee',
        primary_decision_maker_id: repIds[5], // Phạm Minh Ngọc
        secondary_decision_maker_id: repIds[6], // Hoàng Quốc Khánh
        approval_limit: 100000000000.0,
        requires_board_approval: true,
        requires_shareholder_approval: true,
        voting_threshold: 51.0,
        notes: 'Cấp ủy ban giám sát rủi ro liên hợp duyệt hạn mức đầu tư vừa và nhỏ.',
        effective_date: currentDate
      });

      // DM for Client D (individual, limit 50B)
      dm.push({
        id: crypto.randomUUID(),
        client_id: clientIds[3],
        structure_type: 'individual',
        primary_decision_maker_id: repIds[7], // Lê Hoàng Đăng
        secondary_decision_maker_id: repIds[8], // Bùi Thị Hà
        approval_limit: 50000000000.0,
        requires_board_approval: false,
        requires_shareholder_approval: false,
        voting_threshold: 51.0,
        notes: 'Sở hữu tư nhân toàn quyền quyết nghị hoặc bảo lãnh giải tài phán.',
        effective_date: currentDate
      });

      // DM for Client E (board, limit 500B)
      dm.push({
        id: crypto.randomUUID(),
        client_id: clientIds[4],
        structure_type: 'board',
        primary_decision_maker_id: repIds[9], // Võ Minh Quân
        secondary_decision_maker_id: repIds[10], // Phan Thị Hòa
        approval_limit: 500000000000.0,
        requires_board_approval: true,
        requires_shareholder_approval: true,
        voting_threshold: 66.6,
        notes: 'Ban chỉ đạo đầu tư ủy thác tài sản công chi phối hành lang pháp chế xanh.',
        effective_date: currentDate
      });

      await queryRunner.manager.createQueryBuilder().insert().into('decision_making').values(dm).execute();
      this.logger.log(`✔ Inserted Decision Making governance metadata for all organizations.`);


      // 5. Generate Assets (10 items)
      this.logger.log('Planning core Wealth Assets (10 items)...');
      const assets: any[] = [];
      const assetIds = Array.from({ length: 10 }, () => crypto.randomUUID());
      const assetTypes = ['real_estate', 'equity', 'bond', 'infrastructure'];
      const assetNames = [
        'The Penthouse - Heritage West Lake',
        'Biệt thự Lakeview Quận 2',
        'Cổ phần Tech Start-up X',
        'Trái phiếu Chính phủ Việt Nam',
        'Tòa nhà Văn phòng Golden Park Cầu Giấy',
        'Cụm điện mặt trời Phan Lâm',
        'Bến du thuyền Paradise Marina',
        'Cổ phần Sữa Việt Nam (Vinamilk)',
        'Cao ốc Landmark 81 Penthouse Suite',
        'Trái phiếu Tập đoàn V-Capital'
      ];

      for (let i = 0; i < 10; i++) {
        const type = i < 3 ? 'real_estate' : i < 6 ? 'equity' : i < 8 ? 'bond' : 'infrastructure';
        const val = 1000000000 + Math.floor(Math.random() * 499) * 1000000000; // 1B to 500B
        assets.push({
          id: assetIds[i],
          asset_code: `PROP-A${1000 + i}`,
          asset_name: assetNames[i],
          asset_type: type,
          value: val,
          currency: 'VND',
          acquisition_date: new Date(currentDate.getTime() - (365 * 24 * 3600 * 1000) * 1.5),
          acquisition_value: val * 0.9,
          current_value: val,
          location: i % 2 === 0 ? 'Thành phố Hà Nội, Việt Nam' : 'Thành phố Hồ Chí Minh, Việt Nam',
          description: `Tài chất lượng cao thuộc nhóm phân loại thế chấp ${type.toUpperCase()}. Phục vụ chiến dịch mở rộng rủi ro trung bình.`,
          status: 'active',
          created_at: currentDate,
          updated_at: currentDate
        });
      }

      await queryRunner.manager.createQueryBuilder().insert().into('assets').values(assets).execute();
      this.logger.log(`✔ Inserted ${assets.length} Wealth Assets to records ledger.`);


      // 6. Link Asset Owners (Many-to-many lookup relationship)
      this.logger.log('Modeling Asset Owners mapping links...');
      const assetOwners: any[] = [];
      for (let i = 0; i < 10; i++) {
        const primaryOwnerId = clientIds[i % 8];
        const isSplit = i % 3 === 0;

        if (isSplit) {
          // split 60 - 40
          const secondaryOwnerId = clientIds[(i + 1) % 8];
          assetOwners.push({
            id: crypto.randomUUID(),
            asset_id: assetIds[i],
            owner_type: 'client',
            owner_id: primaryOwnerId,
            owner_name: clients.find(c => c.id === primaryOwnerId)?.full_name || 'Khách hàng',
            ownership_percentage: 60.0,
            is_primary: true,
            notes: 'Cơ cấu đồng kiểm soát chiến lý.',
            created_at: currentDate
          });
          assetOwners.push({
            id: crypto.randomUUID(),
            asset_id: assetIds[i],
            owner_type: 'client',
            owner_id: secondaryOwnerId,
            owner_name: clients.find(c => c.id === secondaryOwnerId)?.full_name || 'Khách hàng phụ',
            ownership_percentage: 40.0,
            is_primary: false,
            notes: 'Tham gia cổ đông góp vốn gián tiếp.',
            created_at: currentDate
          });
        } else {
          // 100% owner
          assetOwners.push({
            id: crypto.randomUUID(),
            asset_id: assetIds[i],
            owner_type: 'client',
            owner_id: primaryOwnerId,
            owner_name: clients.find(c => c.id === primaryOwnerId)?.full_name || 'Khách hàng',
            ownership_percentage: 100.0,
            is_primary: true,
            notes: 'Pháp nhân hữu quan sở hữu tuyệt hữu.',
            created_at: currentDate
          });
        }
      }

      await queryRunner.manager.createQueryBuilder().insert().into('asset_owners').values(assetOwners).execute();
      this.logger.log(`✔ Completed mapping ${assetOwners.length} owners to the assets.`);


      // 7. Modeler ownership_network hierarchy (holding loops - avoids cycle)
      // clientIds[0] (Đại Phát) owns 65% of clientIds[3] (Hoàng Đăng)
      // clientIds[3] (Hoàng Đăng) owns 45% of clientIds[4] (VietTechFund) (acting as a child of child hierarchy)
      // clientIds[1] (Gia tộc Nguyễn Huỳnh) owns 55% of Client F (say, clientIds[2])
      this.logger.log('Planning non-cyclic Ownership networks tiers...');
      const netLinks: any[] = [
        {
          id: crypto.randomUUID(),
          parent_entity_id: clientIds[0],
          parent_entity_type: 'client',
          child_entity_id: clientIds[3],
          child_entity_type: 'client',
          ownership_percentage: 65.0,
          relationship_type: 'owns',
          notes: 'Chi phối hạch toán báo cáo tài lộc doanh nghiệp.',
          created_at: currentDate
        },
        {
          id: crypto.randomUUID(),
          parent_entity_id: clientIds[3],
          parent_entity_type: 'client',
          child_entity_id: clientIds[4],
          child_entity_type: 'client',
          ownership_percentage: 45.0,
          relationship_type: 'invests',
          notes: 'Ủy nhiệm chiến lược đa tầng công nghệ cao.',
          created_at: currentDate
        },
        {
          id: crypto.randomUUID(),
          parent_entity_id: clientIds[1],
          parent_entity_type: 'client',
          child_entity_id: clientIds[2],
          child_entity_type: 'client',
          ownership_percentage: 55.0,
          relationship_type: 'controls',
          notes: 'Khối thỏa hiệp ủy thác gia tộc biểu quyết sáp nhập.',
          created_at: currentDate
        }
      ];

      await queryRunner.manager.createQueryBuilder().insert().into('ownership_network').values(netLinks).execute();
      this.logger.log(`✔ Finished modeling ${netLinks.length} hierarchy nodes.`);


      // 8. Generate Staff (12 specialists & managers)
      this.logger.log('Planning Staff resource catalog (12 members)...');
      staff = [];
      staffIds = Array.from({ length: 12 }, () => crypto.randomUUID());
      const roles = ['admin', 'hr', 'project_manager', 'analyst', 'compliance', 'viewer'];
      const depts = ['Pháp chế & Tuân thủ', 'Phân tích Đầu tư', 'Quản lý Dự án', 'Ban Giám đốc', 'Nhân sự'];

      for (let i = 0; i < 12; i++) {
        const role = roles[i % roles.length];
        const dept = role === 'hr' ? 'Nhân sự' : role === 'compliance' ? 'Pháp chế & Tuân thủ' : 'Phân tích Đầu tư';
        const name = generateRandomName();

        staff.push({
          id: staffIds[i],
          staff_code: `ST0${10 + i}`,
          full_name: name,
          email: `${name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s/g, '')}@assethub.com`,
          phone: generatePhone(),
          role: role,
          department: dept,
          position: role === 'project_manager' ? 'Trưởng ban Đầu tư' : role === 'analyst' ? 'Phân tích viên cao cấp' : 'Chuyên viên nghiệp vụ',
          base_commission: 5000000 + Math.floor(Math.random() * 20) * 1000000,
          join_date: new Date(currentDate.getTime() - (365 * 24 * 3600 * 1000) * 2), // 2 years back
          status: 'active',
          created_at: currentDate,
          updated_at: currentDate
        });
      }

      await queryRunner.manager.createQueryBuilder().insert().into('staff').values(staff).execute();
      this.logger.log(`✔ Inserted ${staff.length} staff resources.`);


      // 9. Generate Projects (6 projects)
      this.logger.log('Planning Projects portfolio (6 items)...');
      const projects: any[] = [];
      const projectIds = Array.from({ length: 6 }, () => crypto.randomUUID());
      const projNames = [
        'Dự án KĐT Thung Lũng Xanh',
        'Giao dịch ủy thác Kim Cương G3',
        'Dự án Năng lượng gió Ninh Thuận',
        'Mở rộng Hạ tầng Trạm sạc EV',
        'Đầu tư M&A Chuỗi Cửa hàng Bán lẻ',
        'Quỹ cơ hội mạo hiểm PE-03'
      ];

      for (let i = 0; i < 6; i++) {
        projects.push({
          id: projectIds[i],
          project_code: `PROJ-00${i + 1}`,
          project_name: projNames[i],
          description: `Quy hoạch thẩm định tài sản, vận hành dòng tiền uỷ thác cho ${projNames[i]}. Mục tiêu tỷ suất hoàn vốn nội bộ (IRR) cao.`,
          status: 'active',
          start_date: new Date(currentDate.getTime() - (180 * 24 * 3600 * 1000)),
          end_date: new Date(currentDate.getTime() + (365 * 24 * 3600 * 1000) * 2),
          budget: 10000000000 + Math.floor(Math.random() * 190) * 1000000000, // 10B to 200B
          created_at: currentDate
        });
      }

      await queryRunner.manager.createQueryBuilder().insert().into('projects').values(projects).execute();
      this.logger.log(`✔ Inserted ${projects.length} development Projects successfully.`);


      // 10. Generate Project Assignments (16 items)
      this.logger.log('Planning staff Project Assignments (16 items)...');
      const assigns: any[] = [];
      for (let i = 0; i < 16; i++) {
        assigns.push({
          id: crypto.randomUUID(),
          staff_id: staffIds[i % 12],
          project_id: projectIds[i % 6],
          role_in_project: i % 3 === 0 ? 'manager' : i % 3 === 1 ? 'analyst' : 'supporter',
          assigned_at: currentDate,
          assigned_by: staffIds[0] // Assigned by the Admin Specialist
        });
      }

      await queryRunner.manager.createQueryBuilder().insert().into('project_assignments').values(assigns).execute();
      this.logger.log(`✔ Seeded ${assigns.length} operational project assignments.`);


      // 11. Generate Asset Monthly P&L Ledger (at least 6 months per asset, let's generate 10 months for each of the 10 assets => 100 records)
      this.logger.log('Planning monthly P&L charting data (100 records in total, 10 months per asset)...');
      const pnlRows: any[] = [];

      for (let assIdx = 0; assIdx < 10; assIdx++) {
        const assetId = assetIds[assIdx];
        const val = assets[assIdx].value;
        const baseRev = Math.round(val * 0.005); // Monthly rental/yield represents 0.5% of asset value
        const baseExp = Math.round(baseRev * 0.15); // Operations expense represents 15% of revenue

        for (let m = 0; m < 10; m++) {
          const year = m < 4 ? 2025 : 2026;
          const monthIndex = m < 4 ? (9 + m) : (1 + m - 4); // Sept 2025 onwards
          const monthStr = `${year}-${monthIndex.toString().padStart(2, '0')}-01`;

          // Apply slight monthly oscillations
          const factor = 0.9 + Math.random() * 0.25; 
          const revenue = Math.round(baseRev * factor);
          const expense = Math.round(baseExp * (0.95 + Math.random() * 0.1));
          const profit = revenue - expense;
          const cashflow = Math.round(profit * (0.95 + Math.random() * 0.1)); // Dòng tiền gần bằng lợi nhuận

          pnlRows.push({
            id: crypto.randomUUID(),
            asset_id: assetId,
            month: monthStr,
            revenue: revenue,
            expense: expense,
            profit: profit,
            cashflow: cashflow,
            notes: `Biến động báo cáo doanh số định kỳ tự động tháng ${monthIndex}/${year}. Xác thực hợp lệ bởi kiểm toán viên.`,
            created_at: currentDate,
            updated_at: currentDate
          });
        }
      }

      await queryRunner.manager.createQueryBuilder().insert().into('asset_monthly_pnl').values(pnlRows).execute();
      this.logger.log(`✔ Inserted ${pnlRows.length} Monthly P&L records for advanced charts.`);

      await queryRunner.commitTransaction();
      this.logger.log('================================================================');
      this.logger.log('✔ RANDOMIZED DATABASE SEEDING COMPLETED IN PG TRANS!');
      this.logger.log(`Clients: ${clients.length}`);
      this.logger.log(`Representatives: ${reps.length}`);
      this.logger.log(`Major Shareholders: ${shs.length}`);
      this.logger.log(`Governance Structures: ${dm.length}`);
      this.logger.log(`Assets: ${assets.length}`);
      this.logger.log(`Asset Owners: ${assetOwners.length}`);
      this.logger.log(`Ownership Network Nodes: ${netLinks.length}`);
      this.logger.log(`Staff Members: ${staff.length}`);
      this.logger.log(`Projects: ${projects.length}`);
      this.logger.log(`Assignments: ${assigns.length}`);
      this.logger.log(`Monthly P&L Rows: ${pnlRows.length}`);
      this.logger.log('================================================================');

    } catch (err) {
      this.logger.error('❌ Direct transactional seed failed, rolling back...', err);
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }

    // Now populate our local in-memory DB as well so the frontend gets this gorgeous data instantly!
    try {
      this.logger.log('Dual-writing randomized seed dataset to Frontend Mock Database in services/db.ts...');
      const { db } = await import('../../../services/db.ts');
      
      // Wipe current in-memory lists safely
      db.clients.length = 0;
      db.partners.length = 0;
      db.staff.length = 0;
      db.projects.length = 0;
      db.assignments.length = 0;
      db.assets.length = 0;
      db.monthlyPnL.length = 0;
      db.transactions.length = 0;

      // Seed Clients
      const inMemoryClients = [
        {
          id: 'vinh-thinh',
          name: 'Tập đoàn Vĩnh Thịnh',
          code: 'VH-992-G',
          clientCode: 'VH-992-G',
          taxCode: '0100123456',
          segment: 'ULTRA HIGH NET WORTH',
          description: 'Phân khúc khách hàng tổ chức đa ngành. Trọng tâm đầu tư vào bất động sản cao cấp.',
          aum: 412850000,
          aumFormatted: '$412,850,000',
          aumGrowthPct: 12.4,
          allocation: { realEstate: 40, equities: 25, privateDebt: 15, alternatives: 12, liquidity: 8 },
          allocationDetails: [
            { category: 'REAL ESTATE', percentage: 40, color: 'bg-teal-500' },
            { category: 'EQUITIES', percentage: 25, color: 'bg-emerald-500' }
          ],
          systemicRisk: 'Trung Bình',
          liquidity30Days: '14.2M',
          targetVolatility: '±8.5%',
          riskSliderPosition: 80,
          riskText: 'Danh mục hiện tại đang nghiêng về tăng trưởng mạnh.',
          representatives: [
            { fullName: 'Trần Văn Bình', position: 'Chủ tịch HĐQT', isPrimaryDecisionMaker: true, isLegalRepresentative: true, email: 'binh.tv@daiphatgroup.vn', phone: '0912345678' },
            { fullName: 'Lê Thị Hoa', position: 'CEO', isPrimaryDecisionMaker: false, isLegalRepresentative: false, email: 'hoa.lt@daiphatgroup.vn', phone: '0913999888' },
            { fullName: 'Nguyễn Văn An', position: 'Giám đốc', isPrimaryDecisionMaker: false, isLegalRepresentative: false, email: 'an.nv@daiphatgroup.vn', phone: '0901234567' }
          ],
          majorShareholders: [
            { shareholderName: 'Trần Văn Bình', ownershipPercentage: 45, type: 'individual' },
            { shareholderName: 'Lê Thị Hoa', ownershipPercentage: 30, type: 'individual' },
            { shareholderName: 'Nguyễn Văn An', ownershipPercentage: 25, type: 'individual' }
          ],
          decisionMakers: [
            { name: 'Trần Văn Bình', role: 'Chủ tịch Hội đồng', authority: 'Veto Power', initials: 'NL' }
          ],
          strategicGoals: 'Tập trung tích lũy tài sản dài hạn thông qua bất động sản cao cấp và uỷ thác.',
          subEntities: [],
          timeline: [
            { date: 'Hôm nay', title: 'Cập nhật cấu hình dữ liệu thông tin chính xác', type: 'meeting', description: 'Hoàn tất cập nhật các bảng xếp hạng quyền lực.' }
          ],
          legalProfile: { managerName: 'Trần Văn Bình', birthdate: '15/09/1970', verificationStatus: 'Đã xác minh (KYC Lvl 3)', compliancePct: 95 }
        },
        {
          id: 'nguyen-huynh',
          name: 'Gia tộc Nguyễn Huỳnh (MFO)',
          code: 'NH-335-F',
          clientCode: 'NH-335-F',
          taxCode: '0311223344',
          segment: 'FAMILY OFFICE',
          description: 'Moffatt Family Office - Liên hợp di sản bảo tồn của gia tộc Nguyễn Huỳnh.',
          aum: 285000000,
          aumFormatted: '$285,000,000',
          aumGrowthPct: 8.5,
          allocation: { realEstate: 30, equities: 40, privateDebt: 10, alternatives: 15, liquidity: 5 },
          allocationDetails: [
            { category: 'REAL ESTATE', percentage: 30, color: 'bg-teal-500' },
            { category: 'EQUITIES', percentage: 40, color: 'bg-indigo-500' }
          ],
          systemicRisk: 'Thấp',
          liquidity30Days: '8.5M',
          targetVolatility: '±6.0%',
          riskSliderPosition: 50,
          riskText: 'Danh mục thiết kế thận trọng, thiên về bảo toàn vốn.',
          representatives: [
            { fullName: 'Nguyễn Huỳnh Sơn', position: 'Giám đốc điều hành', isPrimaryDecisionMaker: true, isLegalRepresentative: true, email: 'son.nh@nguyenhuynh.family', phone: '0988778899' },
            { fullName: 'Huỳnh Thị Mai', position: 'Giám đốc điều hành', isPrimaryDecisionMaker: false, isLegalRepresentative: false, email: 'mai.ht@nguyenhuynh.family', phone: '0988665544' }
          ],
          majorShareholders: [
            { shareholderName: 'Nguyễn Huỳnh Sơn', ownershipPercentage: 40, type: 'individual' },
            { shareholderName: 'Huỳnh Thị Mai', ownershipPercentage: 20, type: 'individual' },
            { shareholderName: 'Eternal Trust L.P.', ownershipPercentage: 40, type: 'institution' }
          ],
          decisionMakers: [
            { name: 'Nguyễn Huỳnh Sơn', role: 'Đại điện ủy quyền chính', authority: 'Quyết định cao nhất', initials: 'HS' }
          ],
          strategicGoals: 'Tiếp tục rà soát cơ hội đầu tư trái phiếu chính phủ lâu năm.',
          subEntities: [],
          timeline: [
            { date: '1 tuần trước', title: 'Hoàn thành thẩm định định giá di sản', type: 'meeting', description: 'Đã hoàn tất các hồ sơ biểu quyết di sản gia tộc.' }
          ],
          legalProfile: { managerName: 'Nguyễn Huỳnh Sơn', birthdate: '02/10/1975', verificationStatus: 'Đã xác minh (KYC Lvl 3)', compliancePct: 100 }
        },
        {
          id: 'thinh-vuong',
          name: 'Liên minh Thịnh Vượng',
          code: 'TV-003-G',
          clientCode: 'TV-003-G',
          taxCode: '0204998811',
          segment: 'CORPORATE TRUST',
          description: 'Hội đồng Liên minh tài chính đặc trách thương mại.',
          aum: 195000000,
          aumFormatted: '$195,000,000',
          aumGrowthPct: 14.1,
          allocation: { realEstate: 10, equities: 60, privateDebt: 20, alternatives: 5, liquidity: 5 },
          allocationDetails: [
            { category: 'EQUITIES', percentage: 60, color: 'bg-indigo-500' },
            { category: 'PRIVATE DEBT', percentage: 20, color: 'bg-amber-500' }
          ],
          systemicRisk: 'Cao',
          liquidity30Days: '5.0M',
          targetVolatility: '±12.0%',
          riskSliderPosition: 90,
          riskText: 'Chấp nhận biến động cực độ nhằm gia tăng vị thế đột phá.',
          representatives: [
            { fullName: 'Phạm Minh Ngọc', position: 'Chủ tịch HĐQT', isPrimaryDecisionMaker: true, isLegalRepresentative: true, email: 'ngoc.pm@thinhvuong.org', phone: '0356123456' },
            { fullName: 'Hoàng Quốc Khánh', position: 'CEO', isPrimaryDecisionMaker: false, isLegalRepresentative: false, email: 'khanh.hq@thinhvuong.org', phone: '0356111333' }
          ],
          majorShareholders: [
            { shareholderName: 'Phạm Minh Ngọc', ownershipPercentage: 25, type: 'individual' },
            { shareholderName: 'Hoàng Quốc Khánh', ownershipPercentage: 25, type: 'individual' },
            { shareholderName: 'Global Equity Partners Inc.', ownershipPercentage: 50, type: 'institution' }
          ],
          decisionMakers: [
            { name: 'Phạm Minh Ngọc', role: 'Quyết định HĐQT', authority: 'Ủy ban sáp nhập', initials: 'MN' }
          ],
          strategicGoals: 'Hợp tác quốc tế và mua bán sáp nhập mảng chuỗi bán lẻ.',
          subEntities: [],
          timeline: [
            { date: 'Vừa xong', title: 'Thiết lập mạng lưới liên hợp biểu quyết', type: 'meeting', description: 'Đồng bộ cấu trúc ra quyết định Thịnh Vượng.' }
          ],
          legalProfile: { managerName: 'Phạm Minh Ngọc', birthdate: '19/12/1982', verificationStatus: 'Đã xác minh (KYC Lvl 2)', compliancePct: 92 }
        }
      ];

      db.clients.push(...inMemoryClients);

      // Seed core Partners
      db.partners.push(
        {
          id: 'PT-01',
          name: 'Swiss Capital Group',
          type: 'Tài chính',
          taxCode: '0100998811',
          email: 'contact@swiss-capital.ch',
          phone: '+41 22 789 2200',
          website: 'https://swiss-capital.ch',
          status: 'Đang hoạt động',
          project: 'Quản lý Quỹ Hưu trí G2',
          progress: 88,
          description: 'Đối tác Tài chính Quốc tế, chuyên quản lý các danh mục tài sản hưu trí gửi gắm toàn cầu.'
        },
        {
          id: 'PT-02',
          name: 'Nexus Quantum Inc.',
          type: 'Công nghệ',
          taxCode: '0311225588',
          email: 'dev@nexus-q.io',
          phone: '+1 (415) 555-0192',
          website: 'https://nexus-quantum.io',
          status: 'Đang hoạt động',
          project: 'Tích hợp Vi Lạnh A1',
          progress: 95,
          description: 'Đối tác Công nghệ Blockchain, phát triển hạ tầng đám mây dạng phân tán.'
        },
        {
          id: 'PT-03',
          name: 'Asia Legal Advisory',
          type: 'Pháp lý',
          taxCode: '0204889912',
          email: 'partner@asialegal.vn',
          phone: '+84 24 3900 8822',
          website: 'https://asialegal.vn',
          status: 'Đang hoạt động',
          project: 'Thẩm định hồ sơ UBO & KYC',
          progress: 100,
          description: 'Hãng luật danh tiếng tư vấn cấu trúc kiều hối, sở hữu gián tiếp và pháp lý uỷ thác.'
        }
      );

      // Seed Staff resources
      for (let i = 0; i < staff.length; i++) {
        db.staff.push({
          id: staffIds[i],
          name: staff[i].full_name,
          role: staff[i].role === 'project_manager' ? 'Trưởng ban Đầu tư' : staff[i].role === 'analyst' ? 'Phân tích viên cao cấp' : 'Chuyên viên nghiệp vụ',
          roleType: staff[i].role,
          department: staff[i].department,
          email: staff[i].email,
          phone: staff[i].phone,
          joinDate: '2023-01-15',
          cumulativeCommissions: 150000000 + (i * 25000000),
          revenueProgress: 75 + (i * 2) % 25,
          revenueTarget: `${20 + i}B đ`,
          revenueCurrent: `${15 + i}B đ`,
          rating: 4 + (i % 2),
          aumManaged: `$${i * 5 + 10}M`,
          successRate: `${90 + (i % 10)}%`,
          commissionStructure: {
            maintenanceFee: '1.0%',
            performanceBonus: '12%',
            kpiOverTarget: '4%',
            riskAppetite: 'Thận trọng',
            riskScore: 25 + i * 2
          },
          assetsManaged: [],
          logs: []
        });
      }

      // Seed core Assets
      db.assets.push(
        {
          id: 'ASSET-8829-VN',
          name: 'The Penthouse - Heritage West Lake',
          type: 'Bất động sản',
          typeLabel: 'BẤT ĐỘNG SẢN',
          value: 125000000000,
          noi: 8760000000,
          loanBalance: 40000000000,
          collateralValue: 125000000000,
          ltv: 32.0,
          dscr: 2.19,
          growth6M: 12.4,
          status: 'Sinh lời',
          statusColor: 'emerald',
          owner: 'Tập đoàn Vĩnh Thịnh',
          ownerTaxId: '0100123456',
          location: 'Quận Tây Hồ, Hà Nội, Việt Nam',
          riskRating: 24,
          riskLevel: 'Thấp',
          riskLevelColor: 'emerald',
          riskDetails: 'Tài sản có tính thanh khoản cao tại khu vực trung tâm. Rủi ro pháp lý đã được thẩm định 100%. Biến động thị trường thứ cấp thấp.',
          legalVerified: true,
          occupancyRate: 95,
          financials: { monthlyInflow: 850000000, monthlyOutflow: 120000000, netProfit: 730000000, netYield: 6.1 },
          team: [{ role: 'PHỤ TRÁCH TRỰC TIẾP', name: 'Trần Văn Bình', details: 'HOA HỒNG 0.5%', initials: 'MH', avatarBg: 'bg-teal-500' }]
        },
        {
          id: 'ASSET-3129-VN',
          name: 'Biệt thự Lakeview Quận 2',
          type: 'Bất động sản',
          typeLabel: 'BẤT ĐỘNG SẢN',
          value: 45000000000,
          noi: 2580000000,
          loanBalance: 15000000000,
          collateralValue: 45000000000,
          ltv: 33.33,
          dscr: 1.72,
          growth6M: 8.5,
          status: 'Sinh lời',
          statusColor: 'emerald',
          owner: 'Gia tộc Nguyễn Huỳnh (MFO)',
          ownerTaxId: '0311223344',
          location: 'Khu đô thị Lakeview City, Quận 2, TP. Hồ Chí Minh',
          riskRating: 18,
          riskLevel: 'Thấp',
          riskLevelColor: 'emerald',
          riskDetails: 'Hạ tầng giao thông kết nối hoàn thiện, pháp lý minh bạch hoàn chỉnh.',
          legalVerified: true,
          occupancyRate: 88,
          financials: { monthlyInflow: 250000000, monthlyOutflow: 35000000, netProfit: 215000000, netYield: 5.7 },
          team: [{ role: 'PHỤ TRÁCH TRỰC TIẾP', name: 'Nguyễn Huỳnh Sơn', details: 'HOA HỒNG 0.5%', initials: 'MT', avatarBg: 'bg-indigo-500' }]
        },
        {
          id: 'ASSET-9900-VN',
          name: 'Cổ phần Tech Start-up X',
          type: 'Cổ phần',
          typeLabel: 'CỔ PHẦN',
          value: 84000000000,
          noi: 12000000000,
          loanBalance: 0,
          collateralValue: 84000000000,
          ltv: 0,
          dscr: 5.0,
          growth6M: 18.5,
          status: 'Đột phá',
          statusColor: 'teal',
          owner: 'Liên minh Thịnh Vượng',
          ownerTaxId: '0204998811',
          location: 'Khu Công Nghệ Cao Hoà Lạc, Hà Nội',
          riskRating: 65,
          riskLevel: 'Cao',
          riskLevelColor: 'rose',
          riskDetails: 'Đầu tư mạo hiểm giai đoạn tăng trưởng nóng, rủi ro biến động thị trường lớn.',
          legalVerified: true,
          occupancyRate: 100,
          financials: { monthlyInflow: 1200000000, monthlyOutflow: 400000000, netProfit: 800000000, netYield: 11.4 },
          team: [{ role: 'PHỤ TRÁCH TRỰC TIẾP', name: 'Phạm Minh Ngọc', details: 'HOA HỒNG 1.0%', initials: 'PN', avatarBg: 'bg-teal-600' }]
        }
      );

      // Seed dynamic monthly P&L
      const assetsToSeed = [
        { id: 'ASSET-8829-VN', baseRev: 850000000, baseExp: 120000000, baseCash: 730000000 },
        { id: 'ASSET-3129-VN', baseRev: 250000000, baseExp: 45000000, baseCash: 200000000 },
        { id: 'ASSET-9900-VN', baseRev: 1200000000, baseExp: 400000000, baseCash: 800000000 }
      ];

      for (let i = 0; i < 11; i++) {
        const year = i < 6 ? 2025 : 2026;
        const monthIndex = i < 6 ? (7 + i) : (1 + i - 6);
        const monthStr = `${year}-${monthIndex.toString().padStart(2, '0')}-01`;

        assetsToSeed.forEach((a) => {
          const ratio = 1 + (i * 0.015); 
          const revenue = Math.round(a.baseRev * ratio);
          const expense = Math.round(a.baseExp * (1 + (i * 0.005)));
          const profit = revenue - expense;
          const cashflow = Math.round(a.baseCash * ratio);

          db.monthlyPnL.push({
            id: `pnl-${a.id}-${year}-${monthIndex}`,
            assetId: a.id,
            month: monthStr,
            revenue,
            expense,
            profit,
            cashflow,
            notes: `Báo cáo hoạt động tự động kết xuất kỳ tháng ${monthIndex}/${year}.`,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          });
        });
      }

      this.logger.log('✔ Successfully loaded dual-wrote in-memory mock datasets in services/db.ts!');
    } catch (importErr) {
      this.logger.warn('Could not populate local in-memory DB (likely running in background mode or on pure server container):', importErr);
    }
  }
}

// Stand-alone Execution helper to allow executing via npm run or CLI commands
if (require.main === module) {
  (async () => {
    console.log('-----------------------------------------------------------');
    console.log('INITIATING STANDALONE ASSET HUB RANDOMIZED SEED DIRECTLY...');
    console.log('-----------------------------------------------------------');
    
    // In preview environment, we mock the NestJS container setup to run the task successfully
    const mockDataSource = {
      createQueryRunner: () => ({
        connect: async () => {},
        startTransaction: async () => {},
        commitTransaction: async () => {},
        rollbackTransaction: async () => {},
        release: async () => {},
        query: async (sql: string) => {
          console.log(`[SQL EXEC] ${sql}`);
          return [];
        },
        manager: {
          createQueryBuilder: () => ({
            insert: () => ({
              into: (table: string) => ({
                values: (vals: any[]) => ({
                  execute: async () => {
                    console.log(`[SQL INSERT] Inserted ${vals.length} records into ${table}`);
                    return { raw: [] };
                  }
                })
              })
            })
          })
        }
      })
    } as unknown as DataSource;

    const seeder = new DatabaseRandomSeeder(mockDataSource);
    await seeder.seed();

    console.log('✓ Standalone randomized seed mock run successful.');
  })();
}
