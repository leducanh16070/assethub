import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import * as crypto from 'crypto';

/**
 * Interface declarations mapping to your TypeORM Entities or DB Table Schemas.
 */
interface Client {
  id: string;
  client_code: string;
  full_name: string;
  type: 'individual' | 'organization';
  tax_code?: string;
  email?: string;
  phone?: string;
  industry?: string;
  status: 'active' | 'inactive';
  created_at: Date;
  updated_at: Date;
}

interface Representative {
  id: string;
  client_id: string;
  full_name: string;
  position: string;
  id_number?: string;
  phone?: string;
  email?: string;
  is_legal_representative: boolean;
  is_primary_decision_maker: boolean;
  created_at: Date;
  updated_at: Date;
}

interface MajorShareholder {
  id: string;
  client_id: string;
  shareholder_name: string;
  ownership_percentage: number;
  invested_amount: number;
  relationship_note?: string;
  created_at: Date;
  updated_at: Date;
}

interface DecisionMaking {
  id: string;
  client_id: string;
  structure_type: 'individual' | 'board' | 'family';
  primary_decision_maker_id?: string | null;
  approval_limit: number;
  requires_board_approval: boolean;
  requires_shareholder_approval: boolean;
  voting_threshold?: number;
  notes?: string;
  effective_date: Date;
  created_at: Date;
  updated_at: Date;
}

interface Asset {
  id: string;
  asset_code: string;
  name: string;
  type: string;
  type_label?: string;
  value: number;
  annual_yield?: number;
  risk_level: 'minimal' | 'low' | 'medium' | 'high';
  status: 'active' | 'inactive';
  created_at: Date;
  updated_at: Date;
}

interface AssetOwner {
  id: string;
  asset_id: string;
  client_id: string;
  ownership_percentage: number;
  capital_contribution: number;
  role_in_asset?: string;
  created_at: Date;
  updated_at: Date;
}

interface OwnershipNetwork {
  id: string;
  parent_client_id: string;
  child_client_id: string;
  ownership_percentage: number;
  control_type: 'direct' | 'indirect_holding' | 'ultimate_beneficiary';
  declared_date: Date;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

@Injectable()
export class DatabaseSeeder {
  private readonly logger = new Logger(DatabaseSeeder.name);

  constructor(private readonly dataSource: DataSource) {}

  /**
   * Main seed process entrypoint
   */
  async seed() {
    this.logger.log('Starting Asset Hub Database Seeding Process...');

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 1. Clean existing records safely to avoid foreign key violations
      this.logger.log('Cleaning existing records...');
      await queryRunner.query('TRUNCATE TABLE ownership_network CASCADE;');
      await queryRunner.query('TRUNCATE TABLE asset_owners CASCADE;');
      await queryRunner.query('TRUNCATE TABLE assets CASCADE;');
      await queryRunner.query('TRUNCATE TABLE decision_making CASCADE;');
      await queryRunner.query('TRUNCATE TABLE major_shareholders CASCADE;');
      await queryRunner.query('TRUNCATE TABLE representatives CASCADE;');
      await queryRunner.query('TRUNCATE TABLE clients CASCADE;');

      // 2. Generate and store UUID mappings
      const clientIds = {
        abc: crypto.randomUUID(),
        nva: crypto.randomUUID(),
        elysium: crypto.randomUUID(),
        def: crypto.randomUUID(),
        startupX: crypto.randomUUID(),
      };

      const repIds = {
        abc_rep: crypto.randomUUID(),
        elysium_rep: crypto.randomUUID(),
        def_rep: crypto.randomUUID(),
      };

      const assetIds = {
        vinhomes: crypto.randomUUID(),
        techX: crypto.randomUUID(),
        govBond: crypto.randomUUID(),
        officeBld: crypto.randomUUID(),
      };

      const currentDate = new Date();

      // 3. Populate clients table
      this.logger.log('Seeding client records...');
      const clientsData: Client[] = [
        {
          id: clientIds.abc,
          client_code: 'ABC-001',
          full_name: 'Tập đoàn ABC',
          type: 'organization',
          tax_code: '0100123456',
          email: 'contact@abcgroup.vn',
          phone: '02412345678',
          industry: 'Đa ngành',
          status: 'active',
          created_at: currentDate,
          updated_at: currentDate,
        },
        {
          id: clientIds.nva,
          client_code: 'NVAN-001',
          full_name: 'Nguyễn Văn A',
          type: 'individual',
          email: 'vana@example.com',
          phone: '0909123456',
          status: 'active',
          created_at: currentDate,
          updated_at: currentDate,
        },
        {
          id: clientIds.elysium,
          client_code: 'ELY-001',
          full_name: 'Elysium Family Trust Office',
          type: 'organization',
          tax_code: '0311223344',
          email: 'trustees@elysiumtrust.com',
          phone: '02873009999',
          industry: 'Cơ chế uỷ thác & Quản di sản',
          status: 'active',
          created_at: currentDate,
          updated_at: currentDate,
        },
        {
          id: clientIds.def,
          client_code: 'DEF-001',
          full_name: 'Công ty con DEF',
          type: 'organization',
          tax_code: '0100998877',
          email: 'contact@defcorp.vn',
          phone: '0249876543',
          industry: 'Sản xuất công nghệ cao',
          status: 'active',
          created_at: currentDate,
          updated_at: currentDate,
        },
        {
          id: clientIds.startupX,
          client_code: 'STX-001',
          full_name: 'Start-up X Tech Hub',
          type: 'organization',
          tax_code: '0100554433',
          email: 'hello@startupx.vn',
          phone: '0245551111',
          industry: 'Phần mềm & AI services',
          status: 'active',
          created_at: currentDate,
          updated_at: currentDate,
        },
      ];

      // Insert using QueryBuilder or transactional repository manager
      await queryRunner.manager
        .createQueryBuilder()
        .insert()
        .into('clients')
        .values(clientsData)
        .execute();

      // 4. Populate representatives table
      this.logger.log('Seeding representative records...');
      const repData: Representative[] = [
        {
          id: repIds.abc_rep,
          client_id: clientIds.abc,
          full_name: 'Trần Văn Bình',
          position: 'Chủ tịch HĐQT',
          id_number: '001085002932',
          phone: '0912345678',
          email: 'binh.tv@abcgroup.vn',
          is_legal_representative: true,
          is_primary_decision_maker: true,
          created_at: currentDate,
          updated_at: currentDate,
        },
        {
          id: repIds.elysium_rep,
          client_id: clientIds.elysium,
          full_name: 'Lê Minh Hoàng',
          position: 'Giám đốc Điều hành Đầu tư (CIO)',
          id_number: '079090001821',
          phone: '0988778899',
          email: 'hoang.lm@elysiumtrust.com',
          is_legal_representative: true,
          is_primary_decision_maker: true,
          created_at: currentDate,
          updated_at: currentDate,
        },
        {
          id: repIds.def_rep,
          client_id: clientIds.def,
          full_name: 'Vũ Hà Nam',
          position: 'Tổng Giám đốc',
          id_number: '001090123567',
          phone: '0356123456',
          email: 'nam.vh@defcorp.vn',
          is_legal_representative: true,
          is_primary_decision_maker: true,
          created_at: currentDate,
          updated_at: currentDate,
        },
      ];

      await queryRunner.manager
        .createQueryBuilder()
        .insert()
        .into('representatives')
        .values(repData)
        .execute();

      // 5. Populate major_shareholders table
      this.logger.log('Seeding major shareholder records...');
      const shareholderData: MajorShareholder[] = [
        {
          id: crypto.randomUUID(),
          client_id: clientIds.abc,
          shareholder_name: 'Quỹ đầu tư quốc tế XYZ',
          ownership_percentage: 45.0,
          invested_amount: 500000000000,
          relationship_note: 'Quỹ đầu tư chiến lược tổ chức phát hành',
          created_at: currentDate,
          updated_at: currentDate,
        },
        {
          id: crypto.randomUUID(),
          client_id: clientIds.elysium,
          shareholder_name: 'Gia tộc Lê Văn',
          ownership_percentage: 100.0,
          invested_amount: 1500000000000,
          relationship_note: 'Dòng họ sáng lập tối hữu',
          created_at: currentDate,
          updated_at: currentDate,
        },
        {
          id: crypto.randomUUID(),
          client_id: clientIds.def,
          shareholder_name: 'Tập đoàn ABC',
          ownership_percentage: 60.0,
          invested_amount: 180000000000,
          relationship_note: 'Hạt nhân chính của mảng sản xuất miền Bắc',
          created_at: currentDate,
          updated_at: currentDate,
        },
      ];

      await queryRunner.manager
        .createQueryBuilder()
        .insert()
        .into('major_shareholders')
        .values(shareholderData)
        .execute();

      // 6. Populate decision_making table
      this.logger.log('Seeding governance structures...');
      const decisionData: DecisionMaking[] = [
        {
          id: crypto.randomUUID(),
          client_id: clientIds.abc,
          structure_type: 'board',
          primary_decision_maker_id: repIds.abc_rep,
          approval_limit: 100000000000,
          requires_board_approval: true,
          requires_shareholder_approval: false,
          voting_threshold: 51,
          notes: 'Phê duyệt hạn mức đầu tư dự án cấp đặc biệt trên 100 tỷ',
          effective_date: currentDate,
          created_at: currentDate,
          updated_at: currentDate,
        },
        {
          id: crypto.randomUUID(),
          client_id: clientIds.elysium,
          structure_type: 'family',
          primary_decision_maker_id: repIds.elysium_rep,
          approval_limit: 500000000000,
          requires_board_approval: false,
          requires_shareholder_approval: true,
          voting_threshold: 75,
          notes: 'Ý kiến đa số từ tất cả người thụ hưởng của gia tộc Lê Văn',
          effective_date: currentDate,
          created_at: currentDate,
          updated_at: currentDate,
        },
        {
          id: crypto.randomUUID(),
          client_id: clientIds.nva,
          structure_type: 'individual',
          primary_decision_maker_id: null,
          approval_limit: 10000000000,
          requires_board_approval: false,
          requires_shareholder_approval: false,
          notes: 'Mức uỷ thác tự bảo quản đầu tư',
          effective_date: currentDate,
          created_at: currentDate,
          updated_at: currentDate,
        },
      ];

      await queryRunner.manager
        .createQueryBuilder()
        .insert()
        .into('decision_making')
        .values(decisionData)
        .execute();

      // 7. Populate assets table
      this.logger.log('Seeding core wealth assets...');
      const assetData: Asset[] = [
        {
          id: assetIds.vinhomes,
          asset_code: 'PROP-RIVER-01',
          name: 'Biệt thự Vinhomes Riverside',
          type: 'real_estate',
          type_label: 'Bất động sản cao cấp',
          value: 125000000000,
          annual_yield: 4.2,
          risk_level: 'low',
          status: 'active',
          created_at: currentDate,
          updated_at: currentDate,
        },
        {
          id: assetIds.techX,
          asset_code: 'EQY-STARTUP-X',
          name: 'Cổ phần Tech Start-up X',
          type: 'equity',
          type_label: 'Cổ phần doanh nghiệp tư nhân',
          value: 84000000000,
          annual_yield: 18.5,
          risk_level: 'high',
          status: 'active',
          created_at: currentDate,
          updated_at: currentDate,
        },
        {
          id: assetIds.govBond,
          asset_code: 'BND-GOV-30B',
          name: 'Trái phiếu Chính phủ Việt Nam',
          type: 'bond',
          type_label: 'Trái phiếu chính phủ',
          value: 30000500000,
          annual_yield: 5.8,
          risk_level: 'minimal',
          status: 'active',
          created_at: currentDate,
          updated_at: currentDate,
        },
        {
          id: assetIds.officeBld,
          asset_code: 'PROP-ELY-OFF',
          name: 'Cơ ngơi Elysium Estate Building HCMC',
          type: 'real_estate',
          type_label: 'Tòa nhà văn phòng thương mại',
          value: 420000000000,
          annual_yield: 6.7,
          risk_level: 'low',
          status: 'active',
          created_at: currentDate,
          updated_at: currentDate,
        },
      ];

      await queryRunner.manager
        .createQueryBuilder()
        .insert()
        .into('assets')
        .values(assetData)
        .execute();

      // 8. Populate asset_owners (Many-to-many lookup relationship)
      this.logger.log('Linking asset owners...');
      const ownersData: AssetOwner[] = [
        {
          id: crypto.randomUUID(),
          asset_id: assetIds.vinhomes,
          client_id: clientIds.abc,
          ownership_percentage: 100.0,
          capital_contribution: 125000000000,
          role_in_asset: 'Pháp nhân hữu quan duy nhất',
          created_at: currentDate,
          updated_at: currentDate,
        },
        {
          id: crypto.randomUUID(),
          asset_id: assetIds.techX,
          client_id: clientIds.nva,
          ownership_percentage: 60.0,
          capital_contribution: 50400000000,
          role_in_asset: 'Thành viên sáng lập chính',
          created_at: currentDate,
          updated_at: currentDate,
        },
        {
          id: crypto.randomUUID(),
          asset_id: assetIds.techX,
          client_id: clientIds.abc,
          ownership_percentage: 40.0,
          capital_contribution: 33600000000,
          role_in_asset: 'Nhà đầu tư tổ chức',
          created_at: currentDate,
          updated_at: currentDate,
        },
        {
          id: crypto.randomUUID(),
          asset_id: assetIds.govBond,
          client_id: clientIds.nva,
          ownership_percentage: 100.0,
          capital_contribution: 30000500000,
          role_in_asset: 'Chủ tài khoản uỷ thác',
          created_at: currentDate,
          updated_at: currentDate,
        },
        {
          id: crypto.randomUUID(),
          asset_id: assetIds.officeBld,
          client_id: clientIds.elysium,
          ownership_percentage: 100.0,
          capital_contribution: 420000000000,
          role_in_asset: 'Chủ sở hữu thụ hưởng di sản gia tộc',
          created_at: currentDate,
          updated_at: currentDate,
        },
      ];

      await queryRunner.manager
        .createQueryBuilder()
        .insert()
        .into('asset_owners')
        .values(ownersData)
        .execute();

      // 9. Populate ownership network (hierarchical holdings)
      this.logger.log('Modeling ownership networks hierarchy (holding loops)...');
      const networkData: OwnershipNetwork[] = [
        {
          id: crypto.randomUUID(),
          parent_client_id: clientIds.abc,
          child_client_id: clientIds.def,
          ownership_percentage: 60.0,
          control_type: 'direct',
          declared_date: currentDate,
          is_active: true,
          created_at: currentDate,
          updated_at: currentDate,
        },
        {
          id: crypto.randomUUID(),
          parent_client_id: clientIds.def,
          child_client_id: clientIds.startupX,
          ownership_percentage: 40.0,
          control_type: 'indirect_holding',
          declared_date: currentDate,
          is_active: true,
          created_at: currentDate,
          updated_at: currentDate,
        },
      ];

      await queryRunner.manager
        .createQueryBuilder()
        .insert()
        .into('ownership_network')
        .values(networkData)
        .execute();

      // Commit the database transaction
      await queryRunner.commitTransaction();
      this.logger.log('Database Seeding successfully completed without errors!');
    } catch (error) {
      this.logger.error('Error encountered while seeding database! Rolling back...', error);
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      // Release connection
      await queryRunner.release();
    }
  }
}

// Stand-alone Execution entrypoint helper (when running node or tsx command directly)
if (require.main === module) {
  (async () => {
    console.log('Running seeder independently outside of core NestJS container start...');
    // Real implementation will query or construct a mock connection for preview
    console.log('Seeder process output simulation completed.');
  })();
}
