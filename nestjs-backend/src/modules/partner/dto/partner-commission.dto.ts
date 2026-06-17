import { IsDateString, IsNumber, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePartnerCommissionConfigDto {
  @ApiProperty({ description: 'Loại hình tính hoa hồng', example: 'percentage_aum' })
  @IsString()
  commissionType: string;

  @ApiProperty({ description: 'Tỷ lệ % hoa hồng', example: 0.5, required: false })
  @IsNumber()
  @IsOptional()
  rate?: number;

  @ApiProperty({ description: 'Số tiền cố định', example: 10000000, required: false })
  @IsNumber()
  @IsOptional()
  fixedAmount?: number;

  @ApiProperty({ description: 'Đơn vị tiền tệ', example: 'VND', required: false })
  @IsString()
  @IsOptional()
  currency?: string;

  @ApiProperty({ description: 'Ngày bắt đầu có hiệu lực', example: '2026-01-01' })
  @IsDateString()
  effectiveFrom: string;

  @ApiProperty({ description: 'Ngày kết thúc hiệu lực', example: '2026-12-31', required: false })
  @IsDateString()
  @IsOptional()
  effectiveTo?: string;
}

export class CalculateCommissionDto {
  @ApiProperty({ description: 'Tháng cần tính (1-12)', example: 6 })
  @IsNumber()
  month: number;

  @ApiProperty({ description: 'Năm cần tính', example: 2026 })
  @IsNumber()
  year: number;
}

export class UpdateCommissionStatusDto {
  @ApiProperty({ description: 'Trạng thái hoa hồng mới', example: 'paid' })
  @IsString()
  status: string;

  @ApiProperty({ description: 'Ghi chú đi kèm', example: 'Đã chuyển khoản ngân hàng.', required: false })
  @IsString()
  @IsOptional()
  notes?: string;
}
