import { DataSource } from 'typeorm';
import { dataSourceOptions } from '../../config/typeorm.config';
import { Role } from '../../modules/user/role.entity';
import { Permission } from '../../modules/user/permission.entity';
import { User } from '../../modules/user/user.entity';
import { Asset } from '../../modules/asset/asset.entity';
import { Project } from '../../modules/project/project.entity';
import * as bcrypt from 'bcrypt';

async function runSeed() {
  console.log('--- Initializing Asset Hub SQL database seeding process ---');
  
  const appDataSource = new DataSource(dataSourceOptions);
  await appDataSource.initialize();

  const roleRepo = appDataSource.getRepository(Role);
  const permRepo = appDataSource.getRepository(Permission);
  const userRepo = appDataSource.getRepository(User);
  const assetRepo = appDataSource.getRepository(Asset);
  const projectRepo = appDataSource.getRepository(Project);

  // 1. Roles Definition Seed
  const rolesSeed = [
    { name: 'admin', description: 'Toàn quyền quản trị hệ thống', priority: 10 },
    { name: 'hr', description: 'Quản lý nhân sự và ứng viên', priority: 20 },
    { name: 'project_manager', description: 'Quản lý dự án, có thể sửa dữ liệu', priority: 30 },
    { name: 'analyst', description: 'Phân tích viên, chỉ xem và xuất báo cáo', priority: 40 },
    { name: 'compliance', description: 'Kiểm soát tuân thủ, xem audit log', priority: 50 },
    { name: 'viewer', description: 'Chỉ xem dashboard tổng quan', priority: 60 },
  ];

  const savedRoles: Record<string, Role> = {};
  for (const rData of rolesSeed) {
    let r = await roleRepo.findOneBy({ name: rData.name });
    if (!r) {
      r = roleRepo.create(rData);
      r = await roleRepo.save(r);
    }
    savedRoles[rData.name] = r;
  }
  console.log('✔ Successfully seeded roles matrix.');

  // 2. Granular Permissions Maps Seed
  const permissionMapsList = [
    { resource: 'user', action: 'create', description: 'Khởi tạo tài khoản' },
    { resource: 'user', action: 'read', description: 'Xem hồ sơ tài khoản' },
    { resource: 'user', action: 'update', description: 'Sửa đổi trạng thái quyền hạn' },
    { resource: 'user', action: 'delete', description: 'Xóa tài khoản khỏi sổ' },

    { resource: 'project', action: 'create', description: 'Tạo danh mục mới' },
    { resource: 'project', action: 'read', description: 'Xem danh mục dự án' },
    { resource: 'project', action: 'update', description: 'Cập nhật dự án' },
    { resource: 'project', action: 'delete', description: 'Xóa danh mục dự án' },
    { resource: 'project', action: 'assign', description: 'Ủy nhiệm tài khoản vào dự án' },

    { resource: 'asset', action: 'create', description: 'Tạo tài sản mới' },
    { resource: 'asset', action: 'read', description: 'Xét xem dữ liệu tài sản' },
    { resource: 'asset', action: 'update', description: 'Sửa thông tin định giá tài sản' },
    { resource: 'asset', action: 'delete', description: 'Xóa mục tài sản' },

    { resource: 'transaction', action: 'create', description: 'Khởi tạo đề xuất chuyển khoản' },
    { resource: 'transaction', action: 'read', description: 'Lọc xem biến động sổ giao dịch' },
    { resource: 'transaction', action: 'approve', description: 'Phê duyệt hoặc bác bỏ giao dịch (4-Mắt)' },

    { resource: 'risk', action: 'read', description: 'Truy xem kết quả rủi ro' },
    { resource: 'risk', action: 'simulate', description: 'Khởi chạy Stress testing vĩ mô' },

    { resource: 'banking', action: 'read', description: 'Truy tìm số dư ngân hàng liên kết' },
    { resource: 'banking', action: 'transfer', description: 'Khởi tạo giao dịch Napas chuyển tiền đi' },

    { resource: 'audit', action: 'read', description: 'Truy xuất nhật ký hệ thống' },
    { resource: 'audit', action: 'export', description: 'Kết xuất tải file CSV kết toán' },
  ];

  const savedPermissions: Record<string, Permission> = {};
  for (const pm of permissionMapsList) {
    let p = await permRepo.findOne({ where: { resource: pm.resource, action: pm.action } });
    if (!p) {
      p = permRepo.create(pm);
      p = await permRepo.save(p);
    }
    savedPermissions[`${pm.resource}:${pm.action}`] = p;
  }
  console.log('✔ Successfully seeded granular operations permissions.');

  // 3. Link permissions to Admin and Role profiles
  savedRoles['admin'].permissions = Object.values(savedPermissions);
  await roleRepo.save(savedRoles['admin']);

  // Assign specific groups for Analyst, Compliance, and Viewer
  savedRoles['compliance'].permissions = [
    savedPermissions['audit:read'],
    savedPermissions['audit:export'],
    savedPermissions['risk:read'],
    savedPermissions['transaction:read'],
  ];
  await roleRepo.save(savedRoles['compliance']);

  savedRoles['analyst'].permissions = [
    savedPermissions['project:read'],
    savedPermissions['asset:read'],
    savedPermissions['risk:read'],
    savedPermissions['transaction:read'],
    savedPermissions['banking:read'],
  ];
  await roleRepo.save(savedRoles['analyst']);

  savedRoles['viewer'].permissions = [
    savedPermissions['project:read'],
    savedPermissions['asset:read'],
    savedPermissions['risk:read'],
  ];
  await roleRepo.save(savedRoles['viewer']);

  console.log('✔ Successfully linked permissions matrices to active Roles.');

  // 4. Default Accounts seeding
  const defaultAdminEmail = 'admin@assethub.com';
  let admin = await userRepo.findOne({ where: { email: defaultAdminEmail } });
  if (!admin) {
    const salt = await bcrypt.genSalt(12);
    const hash = await bcrypt.hash('admin123', salt);

    admin = userRepo.create({
      name: 'Quản Trị Viên (Admin)',
      email: defaultAdminEmail,
      passwordHash: hash,
      status: 'active',
      failedLoginAttempts: 0,
      roles: [savedRoles['admin']],
    });
    await userRepo.save(admin);
  }
  console.log(`✔ Seeding default Admin profile successful: ${defaultAdminEmail} (Pass: admin123)`);

  // 5. Initial Sample Projects Seeding
  let sampleProject = await projectRepo.findOne({ where: { code: 'PROJ-VCAP' } });
  if (!sampleProject) {
    sampleProject = projectRepo.create({
      code: 'PROJ-VCAP',
      name: 'Quỹ đầu tư V-Capital',
      description: 'Quản lý dòng tiền, tài sản & đối tác thuộc khối quỹ đầu tư mạo hiểm V-Capital.',
      status: 'active',
    });
    sampleProject = await projectRepo.save(sampleProject);
  }

  // 6. Seed Sample assets inside our database to ensure Risk algorithms and DSCR evaluations run instantly
  const assetCount = await assetRepo.count();
  if (assetCount === 0) {
    const assets = [
      { name: 'Biệt thự Canary Wharf', type: 'Bất động sản', value: 85000000000, noi: 4800000000, loanBalance: 32000000000, collateralValue: 85000000000, ltv: 37.6, dscr: 1.87, projectId: sampleProject.id },
      { name: 'Căn hộ Duplex Thảo Điền', type: 'Bất động sản', value: 24000000000, noi: 1200000000, loanBalance: 12000000000, collateralValue: 24000000000, ltv: 50.0, dscr: 1.25, projectId: sampleProject.id },
      { name: 'Siêu du thuyền Sunseeker', type: 'Thiết bị di động', value: 55000000000, noi: 2200000000, loanBalance: 15000000000, collateralValue: 50000000000, ltv: 30.0, dscr: 1.83, projectId: sampleProject.id },
    ];

    for (const a of assets) {
      const entity = assetRepo.create(a);
      await assetRepo.save(entity);
    }
    console.log('✔ Seeded initial asset and values portfolios for Instant Risk Simulations.');
  }

  console.log('--- Database seeding process successfully finalized ---');
  await appDataSource.destroy();
}

// Support command execution directly via package.json scripts
runSeed().catch(err => {
  console.error('❌ Failed to complete DB seeding sequence:', err);
  process.exit(1);
});
