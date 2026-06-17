import { IsNumber, IsOptional, IsEnum, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum MacroScenario {
  COVID = 'COVID',
  RECESSION = 'RECESSION',
  INFLATION = 'INFLATION',
  STAGFLATION = 'STAGFLATION'
}

export class SimulateStressDto {
  @ApiProperty({ description: 'Tỷ lệ giảm giá trị của tài sản dạng phần trăm (%)', example: 15, required: false })
  @IsNumber()
  @Min(0)
  @Max(100)
  @IsOptional()
  assetMarkdownPercentage?: number;

  @ApiProperty({ description: 'Tỷ lệ tăng thêm lãi suất các hợp đồng tín dụng (bằng Basis Points - bps, e.g. 200bps = 2%)', example: 150, required: false })
  @IsNumber()
  @Min(0)
  @IsOptional()
  interestRatePremiumBasisPoints?: number;

  @ApiProperty({ description: 'Tỷ lệ suy giảm nguồn thu tiền ròng NOI sản sinh từ tài sản (%)', example: 10, required: false })
  @IsNumber()
  @Min(0)
  @Max(100)
  @IsOptional()
  incomeDropPercentage?: number;

  @ApiProperty({ description: 'Kịch bản vĩ mô lựa chọn chạy giả thiết', enum: MacroScenario, example: MacroScenario.RECESSION, required: false })
  @IsEnum(MacroScenario)
  @IsOptional()
  macroScenario?: MacroScenario;
}
