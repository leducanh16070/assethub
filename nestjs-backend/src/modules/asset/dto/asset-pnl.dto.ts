import { IsString, IsNotEmpty, IsOptional, IsNumber, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAssetPnlDto {
  @ApiProperty({ description: 'Tháng lập báo cáo P&L (định dạng YYYY-MM-01)', example: '2026-06-01' })
  @IsDateString()
  @IsNotEmpty()
  month: string;

  @ApiProperty({ description: 'Doanh thu phát sinh trong tháng', example: 120000000 })
  @IsNumber()
  revenue: number;

  @ApiProperty({ description: 'Chi phí phát sinh trong tháng', example: 45000000 })
  @IsNumber()
  expense: number;

  @ApiProperty({ description: 'Dòng tiền thực tế phát sinh', example: 75000000 })
  @IsNumber()
  cashflow: number;

  @ApiProperty({ description: 'Ghi chú chi tiết cho tháng', example: 'Có tiền thuê phát sinh từ khách hàng mới.', required: false })
  @IsString()
  @IsOptional()
  notes?: string;
}

export class UpdateAssetPnlDto {
  @ApiProperty({ description: 'Tháng lập báo cáo P&L (định dạng YYYY-MM-01)', example: '2026-06-01', required: false })
  @IsDateString()
  @IsOptional()
  month?: string;

  @ApiProperty({ description: 'Doanh thu phát sinh trong tháng', example: 125000000, required: false })
  @IsNumber()
  @IsOptional()
  revenue?: number;

  @ApiProperty({ description: 'Chi phí phát sinh trong tháng', example: 40000000, required: false })
  @IsNumber()
  @IsOptional()
  expense?: number;

  @ApiProperty({ description: 'Dòng tiền thực tế phát sinh', example: 85000000, required: false })
  @IsNumber()
  @IsOptional()
  cashflow?: number;

  @ApiProperty({ description: 'Ghi chú chi tiết cho tháng', example: 'Cập nhật điều chỉnh chi phí bảo trì.', required: false })
  @IsString()
  @IsOptional()
  notes?: string;
}
