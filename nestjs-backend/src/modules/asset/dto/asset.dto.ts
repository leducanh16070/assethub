import { 
  IsString, 
  IsNotEmpty, 
  IsOptional, 
  IsUUID, 
  IsNumber, 
  IsBoolean 
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAssetDto {
  @ApiProperty({ description: 'Mã định danh duy nhất của tài sản', example: 'AST-RE-01' })
  @IsString()
  @IsNotEmpty()
  assetCode: string;

  @ApiProperty({ description: 'Tên tài sản', example: 'Căn hộ dịch vụ Alpha Building Quận 3' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Loại tài sản', example: 'real_estate' })
  @IsString()
  @IsNotEmpty()
  type: string; // real_estate, equity, bond, cash, infrastructure, other

  @ApiProperty({ description: 'Định mức định giá tài sản hiện tại (VND)', example: 45000000000 })
  @IsNumber()
  value: number;

  @ApiProperty({ description: 'Mã đơn vị tiền tệ giao dịch', example: 'VND', default: 'VND', required: false })
  @IsString()
  @IsOptional()
  currency?: string;

  @ApiProperty({ description: 'Ngày mua / tiếp quản tài sản (YYYY-MM-DD)', example: '2022-04-18', required: false })
  @IsString()
  @IsOptional()
  acquisitionDate?: string;

  @ApiProperty({ description: 'Giá gốc/giá trị đầu tư ban đầu của tài sản (VND)', example: 38000000000, required: false })
  @IsNumber()
  @IsOptional()
  acquisitionValue?: number;

  @ApiProperty({ description: 'Giá trị thị trường cập nhật gần nhất (VND)', example: 45000000000, required: false })
  @IsNumber()
  @IsOptional()
  currentValue?: number;

  @ApiProperty({ description: 'Địa chỉ địa giới hành chính hoặc tọa độ tài sản', example: '128 Nguyễn Đình Chiểu, Quận 3, TP. Hồ Chí Minh', required: false })
  @IsString()
  @IsOptional()
  location?: string;

  @ApiProperty({ description: 'Mô tả chi tiết đặc điểm tài sản', example: 'Tòa nhà văn phòng 8 tầng nổi và 1 tầng hầm làm bãi đậu xe.', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: 'Trạng thái pháp lý / khai thác tài sản', example: 'active', default: 'active', required: false })
  @IsString()
  @IsOptional()
  status?: string;

  // Additional fields matching old DB
  @ApiProperty({ description: 'Doanh thu thuần hoạt động dự kiến của tài sản (NOI)', example: 250000000, required: false })
  @IsNumber()
  @IsOptional()
  noi?: number;

  @ApiProperty({ description: 'Số dư nợ ngân hàng gắn trên tài sản này', example: 12000000000, required: false })
  @IsNumber()
  @IsOptional()
  loanBalance?: number;

  @ApiProperty({ description: 'Giá trị đảm bảo / Thế chấp đánh giá bởi ngân hàng', example: 32000000000, required: false })
  @IsNumber()
  @IsOptional()
  collateralValue?: number;

  @ApiProperty({ description: 'ID dự án quản lý liên kết', example: 'proj-id-hash-or-uuid', required: false })
  @IsString()
  @IsOptional()
  projectId?: string;
}

export class UpdateAssetDto {
  @ApiProperty({ description: 'Mã định danh duy nhất của tài sản', example: 'AST-RE-01', required: false })
  @IsString()
  @IsOptional()
  assetCode?: string;

  @ApiProperty({ description: 'Tên tài sản mới', example: 'Alpha Building Luxury Suite Quận 3', required: false })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ description: 'Loại tài sản', example: 'real_estate', required: false })
  @IsString()
  @IsOptional()
  type?: string;

  @ApiProperty({ description: 'Giá trị ước tính tài sản (VND)', example: 50000000000, required: false })
  @IsNumber()
  @IsOptional()
  value?: number;

  @ApiProperty({ description: 'Mã đơn vị tiền tệ', example: 'VND', required: false })
  @IsString()
  @IsOptional()
  currency?: string;

  @ApiProperty({ description: 'Ngày mua tài sản (YYYY-MM-DD)', example: '2022-04-18', required: false })
  @IsString()
  @IsOptional()
  acquisitionDate?: string;

  @ApiProperty({ description: 'Giá mua ban đầu (VND)', example: 38000000000, required: false })
  @IsNumber()
  @IsOptional()
  acquisitionValue?: number;

  @ApiProperty({ description: 'Giá trị định giá cập nhật mới nhất (VND)', example: 50000000000, required: false })
  @IsNumber()
  @IsOptional()
  currentValue?: number;

  @ApiProperty({ description: 'Địa điểm tài sản', example: '128 Nguyễn Đình Chiểu, Quận 3, TP. Hồ Chí Minh', required: false })
  @IsString()
  @IsOptional()
  location?: string;

  @ApiProperty({ description: 'Mô tả chi tiết', example: 'Cập nhật lại giá thuê mặt bằng văn phòng tầng trệt.', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: 'Trạng thái', example: 'active', required: false })
  @IsString()
  @IsOptional()
  status?: string;

  @ApiProperty({ description: 'Doanh thu thuần hoạt động dự kiến của tài sản (NOI)', example: 250000000, required: false })
  @IsNumber()
  @IsOptional()
  noi?: number;

  @ApiProperty({ description: 'Số dư nợ ngân hàng', example: 11000000000, required: false })
  @IsNumber()
  @IsOptional()
  loanBalance?: number;

  @ApiProperty({ description: 'Giá trị thế chấp', example: 32000000000, required: false })
  @IsNumber()
  @IsOptional()
  collateralValue?: number;

  @ApiProperty({ description: 'ID dự án liên kết', example: 'proj-id-hash-or-uuid', required: false })
  @IsString()
  @IsOptional()
  projectId?: string;
}

export class AddAssetOwnerDto {
  @ApiProperty({ description: 'Hình thức / Phân loại chủ sở hữu', example: 'client' })
  @IsString()
  @IsNotEmpty()
  ownerType: string; // client, company, individual, fund

  @ApiProperty({ description: 'UUID của chủ thể sở hữu (ví dụ: client_id)', example: 'a98b48f9-4176-46bd-bce6-3e78f9f60f64' })
  @IsUUID('4')
  @IsNotEmpty()
  ownerId: string;

  @ApiProperty({ description: 'Tên hiển thị chủ sở hữu liên hệ trực tiếp', example: 'Alpha Capital Partners', required: false })
  @IsString()
  @IsOptional()
  ownerName?: string;

  @ApiProperty({ description: 'Hệ số/tỷ lệ phần trăm sở hữu tài sản (%)', example: 100 })
  @IsNumber()
  ownershipPercentage: number;

  @ApiProperty({ description: 'Có phải là chủ sở hữu thụ hưởng chính không', example: true, required: false })
  @IsBoolean()
  @IsOptional()
  isPrimary?: boolean;

  @ApiProperty({ description: 'Ghi chú quyền lợi thụ hưởng', example: 'Ủy thác đầu tư thông qua quỹ định danh.', required: false })
  @IsString()
  @IsOptional()
  notes?: string;
}

export class AddOwnershipLinkDto {
  @ApiProperty({ description: 'UUID thực thể sở hữu cấp cha', example: 'a98b48f9-4176-46bd-bce6-3e78f9f60f64' })
  @IsUUID('4')
  @IsNotEmpty()
  parentEntityId: string;

  @ApiProperty({ description: 'Phân loại thực thể cha (ví dụ: client)', example: 'client' })
  @IsString()
  @IsNotEmpty()
  parentEntityType: string; // client, asset

  @ApiProperty({ description: 'UUID thực thể sở hữu cấp con nhận liên kết', example: '35ec7b1e-0ddc-4c60-bd70-20ba2bf7b26d' })
  @IsUUID('4')
  @IsNotEmpty()
  childEntityId: string;

  @ApiProperty({ description: 'Phân loại thực thể con (ví dụ: client)', example: 'client' })
  @IsString()
  @IsNotEmpty()
  childEntityType: string; // client, asset

  @ApiProperty({ description: 'Tỷ lệ sở hữu kiểm soát trực tiếp (%)', example: 60 })
  @IsNumber()
  ownershipPercentage: number;

  @ApiProperty({ description: 'Loại hình liên kết ảnh hưởng', example: 'owns', required: false })
  @IsString()
  @IsOptional()
  relationshipType?: string; // owns, invests, controls, influences

  @ApiProperty({ description: 'Ghi chú liên kết', example: 'Sở hữu quyền biểu quyết và quyền biểu quyết chiến lược.', required: false })
  @IsString()
  @IsOptional()
  notes?: string;
}
