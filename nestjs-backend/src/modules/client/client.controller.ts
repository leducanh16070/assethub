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
import { ClientService } from './services/client.service';
import { RepresentativeService } from './services/representative.service';
import { MajorShareholderService } from './services/major-shareholder.service';
import { DecisionMakingService } from './services/decision-making.service';
import { 
  CreateClientDto, 
  UpdateClientDto, 
  CreateRepresentativeDto, 
  UpdateRepresentativeDto, 
  CreateMajorShareholderDto, 
  CreateDecisionMakingDto 
} from './dto/client.dto';

@ApiTags('Clients (Quản lý hồ sơ Khách hàng doanh nghiệp & gia tộc)')
@ApiBearerAuth('JWT-Auth')
@UseGuards(JwtAuthGuard)
@UseInterceptors(AuditInterceptor)
@Controller('clients')
export class ClientController {
  constructor(
    private readonly clientService: ClientService,
    private readonly repService: RepresentativeService,
    private readonly shService: MajorShareholderService,
    private readonly dmService: DecisionMakingService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Tạo khách hàng mới kèm danh mục đại diện, cổ đông, cấu trúc biểu quyết trong cùng Transaction' })
  @ApiResponse({ status: 201, description: 'Hồ sơ khách hàng, cổ đông lớn và đại diện pháp lý đã lưu thành công.' })
  async create(@Request() req, @Body() dto: CreateClientDto) {
    const userId = req.user?.id || 'anonymous';
    return await this.clientService.create(dto, userId);
  }

  @Get()
  @ApiOperation({ summary: 'Lấy danh sách khách hàng có phân trang và bộ lọc nâng cao' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'skip', required: false, type: Number })
  @ApiQuery({ name: 'code', required: false, type: String })
  @ApiQuery({ name: 'type', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, type: String })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'Tìm theo Tên, Email hoặc Mã' })
  async findAll(
    @Query('limit') limit?: number,
    @Query('skip') skip?: number,
    @Query('code') code?: string,
    @Query('type') type?: string,
    @Query('status') status?: string,
    @Query('search') search?: string,
  ) {
    const limitNum = limit ? Number(limit) : 10;
    const skipNum = skip ? Number(skip) : 0;
    const [data, total] = await this.clientService.findAll(limitNum, skipNum, code, type, status, search);
    return { data, total, limit: limitNum, skip: skipNum };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy chi tiết hồ sơ khách hàng đầy đủ quan hệ liên kết' })
  @ApiParam({ name: 'id', description: 'Client ID (UUID)' })
  async findOne(@Param('id') id: string) {
    return await this.clientService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Cập nhật thông tin nhận dạng hành chính của khách hàng' })
  @ApiParam({ name: 'id', description: 'Client ID (UUID)' })
  async update(@Request() req, @Param('id') id: string, @Body() dto: UpdateClientDto) {
    const userId = req.user?.id || 'anonymous';
    return await this.clientService.update(id, dto, userId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Xóa mềm tài khoản khách hàng (chuyển đổi trạng thái)' })
  @ApiParam({ name: 'id', description: 'Client ID (UUID)' })
  async remove(@Request() req, @Param('id') id: string) {
    const userId = req.user?.id || 'anonymous';
    return await this.clientService.remove(id, userId);
  }

  // --- REGION REPRESENTATIVES ---

  @Post(':id/representatives')
  @ApiOperation({ summary: 'Thêm hồ sơ người đại diện mới vào khách hàng' })
  @ApiParam({ name: 'id', description: 'Client ID (UUID)' })
  async addRepresentative(@Param('id') clientId: string, @Body() dto: CreateRepresentativeDto) {
    return await this.repService.create(clientId, dto);
  }

  @Put(':id/representatives/:repId')
  @ApiOperation({ summary: 'Cập nhật thông tin chi tiết người đại diện của khách hàng' })
  @ApiParam({ name: 'id', description: 'Client ID (UUID)' })
  @ApiParam({ name: 'repId', description: 'Representative ID (UUID)' })
  async updateRepresentative(
    @Param('id') clientId: string,
    @Param('repId') repId: string,
    @Body() dto: UpdateRepresentativeDto,
  ) {
    return await this.repService.update(repId, dto);
  }

  @Delete(':id/representatives/:repId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Xóa người đại diện khỏi hồ sơ khách hàng' })
  @ApiParam({ name: 'id', description: 'Client ID (UUID)' })
  @ApiParam({ name: 'repId', description: 'Representative ID (UUID)' })
  async removeRepresentative(@Param('id') clientId: string, @Param('repId') repId: string) {
    return await this.repService.remove(repId);
  }

  // --- REGION SHAREHOLDERS ---

  @Post(':id/shareholders')
  @ApiOperation({ summary: 'Thêm một cổ đông lớn sở hữu cổ phần (>5%)' })
  @ApiParam({ name: 'id', description: 'Client ID (UUID)' })
  async addShareholder(@Param('id') clientId: string, @Body() dto: CreateMajorShareholderDto) {
    return await this.shService.create(clientId, dto);
  }

  @Delete(':id/shareholders/:shId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Xóa cổ đông lớn ra khỏi danh mục đầu tư nắm quyền' })
  @ApiParam({ name: 'id', description: 'Client ID (UUID)' })
  @ApiParam({ name: 'shId', description: 'Shareholder ID (UUID)' })
  async removeShareholder(@Param('id') clientId: string, @Param('shId') shId: string) {
    return await this.shService.remove(shId);
  }

  // --- REGION DECISION MAKING STRUCTURE ---

  @Put(':id/decision-making')
  @ApiOperation({ summary: 'Thiết lập hoặc cập nhật cấu trúc ra quyết định, biểu quyết của doanh nghiệp' })
  @ApiParam({ name: 'id', description: 'Client ID (UUID)' })
  async upsertDecisionMaking(@Param('id') clientId: string, @Body() dto: CreateDecisionMakingDto) {
    return await this.dmService.upsert(clientId, dto);
  }
}
