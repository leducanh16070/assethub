import { 
  Controller, 
  Get, 
  Post, 
  Put, 
  Delete, 
  Body, 
  Param, 
  Query, 
  UseGuards, 
  Request, 
  UseInterceptors,
  HttpStatus,
  HttpCode
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuditInterceptor } from '../audit/audit.interceptor';
import { AssetService } from './services/asset.service';
import { AssetOwnerService } from './services/asset-owner.service';
import { OwnershipNetworkService } from './services/ownership-network.service';
import { AssetPnlService } from './services/asset-pnl.service';
import { 
  CreateAssetDto, 
  UpdateAssetDto, 
  AddAssetOwnerDto, 
  AddOwnershipLinkDto 
} from './dto/asset.dto';
import { CreateAssetPnlDto, UpdateAssetPnlDto } from './dto/asset-pnl.dto';

@ApiTags('Assets (Quản lý danh mục tài sản & mạng lưới sở hữu chéo)')
@ApiBearerAuth('JWT-Auth')
@UseGuards(JwtAuthGuard)
@UseInterceptors(AuditInterceptor)
@Controller('assets')
export class AssetController {
  constructor(
    private readonly assetService: AssetService,
    private readonly ownerService: AssetOwnerService,
    private readonly networkService: OwnershipNetworkService,
    private readonly pnlService: AssetPnlService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Khai báo danh mục tài sản mới (bất động sản, cổ phần doanh nghiệp, hạ tầng)' })
  @ApiResponse({ status: 201, description: 'Lưu tài sản mới thành công.' })
  async create(@Request() req, @Body() dto: CreateAssetDto) {
    const userId = req.user?.id || 'anonymous';
    return await this.assetService.create(dto, userId);
  }

  @Get()
  @ApiOperation({ summary: 'Lấy danh sách các tài sản, hỗ trợ lọc theo chủ sở hữu (owner_id & owner_type)' })
  @ApiQuery({ name: 'ownerId', required: false, type: String, description: 'Lọc tài sản thuộc sở hữu của ID này' })
  @ApiQuery({ name: 'ownerType', required: false, type: String, description: 'Phân loại chủ sở hữu (client, fund...)' })
  async findAll(
    @Query('ownerId') ownerId?: string,
    @Query('ownerType') ownerType?: string,
  ) {
    return await this.assetService.findAll(ownerId, ownerType);
  }

  @Get('ownership-tree/:entityId')
  @ApiOperation({ summary: 'Truy vấn mạng lưới ảnh hưởng và tính toán tỷ lệ sở hữu gián tiếp đệ quy từ thực thể gốc' })
  @ApiParam({ name: 'entityId', description: 'UUID của Client hoặc công ty mẹ cần truy tìm cây sở hữu' })
  async getOwnershipTree(@Param('entityId') entityId: string) {
    return await this.networkService.getOwnershipTree(entityId);
  }

  @Get('owner-summary/:ownerId')
  @ApiOperation({ summary: 'Tổng hợp phân tích tài chính/giá trị tài sản thực của một chủ sở hữu' })
  @ApiParam({ name: 'ownerId', description: 'Client ID hoặc Owner ID cần tính tổng tài sản' })
  @ApiQuery({ name: 'ownerType', required: false, type: String })
  async getOwnerSummary(
    @Param('ownerId') ownerId: string,
    @Query('ownerType') ownerType?: string,
  ) {
    return await this.assetService.calculateTotalAssetValueByOwner(ownerId, ownerType);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết hồ sơ một tài sản kèm theo danh mục chủ sở hữu thụ hưởng chi tiết' })
  @ApiParam({ name: 'id', description: 'Asset ID (UUID)' })
  async findOne(@Param('id') id: string) {
    const asset = await this.assetService.findOne(id);
    let ownershipTree = null;
    try {
      // Return tree representation for this asset if any links exist
      ownershipTree = await this.networkService.getOwnershipTree(id);
    } catch (e) {
      // Fallback if no tree found or error occurs
    }
    return {
      ...asset,
      ownershipTree,
    };
  }

  @Put(':id')
  @ApiOperation({ summary: 'Cập nhật tham số định giá hoặc thông tin hành chính của tài sản' })
  @ApiParam({ name: 'id', description: 'Asset ID (UUID)' })
  async update(@Request() req, @Param('id') id: string, @Body() dto: UpdateAssetDto) {
    const userId = req.user?.id || 'anonymous';
    return await this.assetService.update(id, dto, userId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Xóa mềm tài sản khỏi danh mụcc quản lý' })
  @ApiParam({ name: 'id', description: 'Asset ID (UUID)' })
  async remove(@Request() req, @Param('id') id: string) {
    const userId = req.user?.id || 'anonymous';
    return await this.assetService.remove(id, userId);
  }

  // --- REGION OWNER LINKS ---

  @Post(':id/owners')
  @ApiOperation({ summary: 'Gán liên kết chủ sở hữu thụ hưởng mới cho tài sản' })
  @ApiParam({ name: 'id', description: 'Asset ID (UUID)' })
  async addOwner(@Param('id') assetId: string, @Body() dto: AddAssetOwnerDto) {
    return await this.ownerService.create(assetId, dto);
  }

  @Delete(':id/owners/:ownerId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Xóa chủ sở hữu ra khỏi tài sản' })
  @ApiParam({ name: 'id', description: 'Asset ID (UUID)' })
  @ApiParam({ name: 'ownerId', description: 'AssetOwner Record ID (UUID)' })
  async removeOwner(@Param('id') assetId: string, @Param('ownerId') ownerId: string) {
    return await this.ownerService.remove(ownerId);
  }

  // --- REGION GLOBAL OWNERSHIP LINKS ---

  @Post('ownership-links')
  @ApiOperation({ summary: 'Khai báo mối liên kết biểu quyết/sở hữu chéo mới giữa cha và con' })
  async addOwnershipLink(@Body() dto: AddOwnershipLinkDto) {
    return await this.networkService.addLink(dto);
  }

  @Delete('ownership-links/:parentId/:childId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Xóa liên kết sở hữu chéo khỏi hệ thống' })
  @ApiParam({ name: 'parentId', description: 'Parent Entity ID' })
  @ApiParam({ name: 'childId', description: 'Child Entity ID' })
  async removeOwnershipLink(
    @Param('parentId') parentId: string,
    @Param('childId') childId: string,
  ) {
    return await this.networkService.removeLink(parentId, childId);
  }

  // --- REGION MONTHLY P&L ---

  @Post(':assetId/pnl')
  @ApiOperation({ summary: 'Thêm mới báo cáo P&L hàng tháng cho tài sản' })
  @ApiParam({ name: 'assetId', description: 'Asset ID (UUID)' })
  async createPnl(
    @Param('assetId') assetId: string,
    @Body() dto: CreateAssetPnlDto
  ) {
    return await this.pnlService.create(assetId, dto);
  }

  @Get(':assetId/pnl')
  @ApiOperation({ summary: 'Lấy danh sách báo cáo P&L hàng tháng của tài sản theo năm' })
  @ApiParam({ name: 'assetId', description: 'Asset ID (UUID)' })
  @ApiQuery({ name: 'year', required: false, type: Number, description: 'Năm cần lọc dữ liệu' })
  async findPnlByYear(
    @Param('assetId') assetId: string,
    @Query('year') year?: number
  ) {
    const yearNum = year ? Number(year) : undefined;
    return await this.pnlService.findByYear(assetId, yearNum);
  }

  @Get(':assetId/pnl/chart')
  @ApiOperation({ summary: 'Lấy dữ liệu P&L cho biểu đồ (tối đa 12 tháng gần nhất)' })
  @ApiParam({ name: 'assetId', description: 'Asset ID (UUID)' })
  async getPnlChart(@Param('assetId') assetId: string) {
    return await this.pnlService.getChartData(assetId);
  }

  @Put(':assetId/pnl/:pnlId')
  @ApiOperation({ summary: 'Cập nhật báo cáo P&L hàng tháng' })
  @ApiParam({ name: 'assetId', description: 'Asset ID (UUID)' })
  @ApiParam({ name: 'pnlId', description: 'Monthly P&L ID (UUID)' })
  async updatePnl(
    @Param('assetId') assetId: string,
    @Param('pnlId') pnlId: string,
    @Body() dto: UpdateAssetPnlDto
  ) {
    return await this.pnlService.update(assetId, pnlId, dto);
  }

  @Delete(':assetId/pnl/:pnlId')
  @ApiOperation({ summary: 'Xóa báo cáo P&L hàng tháng' })
  @ApiParam({ name: 'assetId', description: 'Asset ID (UUID)' })
  @ApiParam({ name: 'pnlId', description: 'Monthly P&L ID (UUID)' })
  async removePnl(
    @Param('assetId') assetId: string,
    @Param('pnlId') pnlId: string
  ) {
    return await this.pnlService.delete(assetId, pnlId);
  }
}
