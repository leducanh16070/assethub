import { IsString, IsNotEmpty, IsEnum, IsNumber, IsOptional, IsUUID, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTransactionDto {
  @ApiProperty({ description: 'Loại hình nghiệp vụ chuyển khoản', enum: ['inflow', 'outflow', 'transfer'] })
  @IsEnum(['inflow', 'outflow', 'transfer'])
  type: 'inflow' | 'outflow' | 'transfer';

  @ApiProperty({ description: 'Giá trị tiền tệ phát sinh giao dịch', example: 500000000 })
  @IsNumber()
  @Min(1000, { message: 'Giá trị giao dịch tối thiểu phải từ 1,000 VND.' })
  amount: number;

  @ApiProperty({ description: 'Tên hoặc số tài khoản nguồn khởi dụng', example: 'BANK-OCB-PRIMARY-HQ', required: false })
  @IsString()
  @IsOptional()
  sourceAccount?: string;

  @ApiProperty({ description: 'Tên hoặc số tài khoản kiểm soát đích', example: 'ACC-DEPOSIT-PARTNER-C' })
  @IsString()
  @IsNotEmpty()
  destinationAccount: string;

  @ApiProperty({ description: 'Mã tham chiếu đối soát duy nhất (nếu có)', example: 'REF-TX-8809001' })
  @IsString()
  @IsNotEmpty()
  referenceCode: string;

  @ApiProperty({ description: 'Mã liên kết dự án', example: 'project-v-capital', required: false })
  @IsUUID('4', { message: 'Mã projectId phải ở định dạng UUID v4 hợp lệ.' })
  @IsOptional()
  projectId?: string;
}

export class ApproveTransactionDto {
  @ApiProperty({ description: 'Trạng thái quyết định hành chính', enum: ['approved', 'rejected'] })
  @IsEnum(['approved', 'rejected'])
  status: 'approved' | 'rejected';

  @ApiProperty({ description: 'Lý do phê duyệt hoặc bác bỏ', example: 'Đã hoàn tất đối chiếu chứng từ pháp lý giao dịch chuyển nhượng.' })
  @IsString()
  @IsOptional()
  reason?: string;
}
