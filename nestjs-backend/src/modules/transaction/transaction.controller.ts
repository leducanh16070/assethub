import { Controller, Get, Post, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery, ApiParam } from '@nestjs/swagger';
import { TransactionService } from './transaction.service';
import { CreateTransactionDto, ApproveTransactionDto } from './transaction.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermission } from '../../common/decorators/permissions.decorator';

@ApiTags('Transactions Ledgers (Nhật Ký và Phê Duyệt Giao Dịch)')
@ApiBearerAuth('JWT-Auth')
@Controller('transactions')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class TransactionController {
  constructor(private readonly transactionService: TransactionService) {}

  @Get()
  @RequirePermission('transaction', 'read')
  @ApiOperation({ summary: 'Lấy danh sách lịch sử biến động sổ cái giao dịch' })
  @ApiQuery({ name: 'projectId', required: false, description: 'Lọc chi tiết theo mã dự án' })
  @ApiQuery({ name: 'status', required: false, description: 'Lọc trạng thái phê duyệt' })
  async getAll(@Query('projectId') projectId?: string, @Query('status') status?: string) {
    return await this.transactionService.findAll(projectId, status);
  }

  @Get(':id')
  @RequirePermission('transaction', 'read')
  @ApiParam({ name: 'id', description: 'Transaction UUID' })
  @ApiOperation({ summary: 'Truy quét tìm kiếm một bút toán giao dịch theo ID' })
  async getOne(@Param('id') id: string) {
    return await this.transactionService.findById(id);
  }

  @Post()
  @RequirePermission('transaction', 'create')
  @ApiOperation({ summary: 'Khởi tạo đề xuất một giao dịch tài chính mới (Chi tiêu, nhận tiền, chuyển quỹ)' })
  @ApiResponse({ status: 201, description: 'Giao dịch khởi tạo thành công ở trạng thái Chờ Duyệt (pending).' })
  async create(@Request() req, @Body() dto: CreateTransactionDto) {
    const userId = req.user.id;
    return await this.transactionService.create(dto, userId);
  }

  @Post(':id/approve')
  @RequirePermission('transaction', 'approve')
  @ApiParam({ name: 'id', description: 'Transaction UUID' })
  @ApiOperation({ summary: 'Quyết định duyệt hoặc bác bỏ giao dịch (Áp dụng nguyên tắc kiểm soát kép 4-Mắt)' })
  @ApiResponse({ status: 200, description: 'Giao dịch thay đổi trạng thái hoàn tất.' })
  async approve(@Request() req, @Param('id') id: string, @Body() dto: ApproveTransactionDto) {
    const approverId = req.user.id;
    return await this.transactionService.approve(id, dto, approverId);
  }
}
