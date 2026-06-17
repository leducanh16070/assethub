import { 
  IsString, 
  IsNotEmpty, 
  IsOptional, 
  IsUUID, 
  IsBoolean, 
  IsNumber, 
  IsEmail, 
  ValidateNested, 
  IsArray 
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class CreateRepresentativeDto {
  @ApiProperty({ description: 'Họ và tên của người đại diện', example: 'Trần Đại Nghĩa' })
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @ApiProperty({ description: 'Chức danh, vị trí của người đại diện', example: 'Tổng Giám Đốc', required: false })
  @IsString()
  @IsOptional()
  position?: string;

  @ApiProperty({ description: 'Chứng minh nhân dân / Căn cước công dân', example: '001095039281', required: false })
  @IsString()
  @IsOptional()
  idNumber?: string;

  @ApiProperty({ description: 'Ngày cấp CMND/CCCD (Định dạng YYYY-MM-DD)', example: '2022-10-15', required: false })
  @IsString()
  @IsOptional()
  idIssueDate?: string;

  @ApiProperty({ description: 'Nơi cấp CMND/CCCD', example: 'Cục Cảnh sát Quản lý hành chính', required: false })
  @IsString()
  @IsOptional()
  idIssuePlace?: string;

  @ApiProperty({ description: 'Số điện thoại', example: '0901234567', required: false })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({ description: 'Địa chỉ hòm thư email', example: 'nghia.tran@alphacapital.vn', required: false })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiProperty({ description: 'Có phải là người đại diện pháp luật hay không', example: true, required: false })
  @IsBoolean()
  @IsOptional()
  isLegalRepresentative?: boolean;

  @ApiProperty({ description: 'Có phải là người ra quyết định chính hay không', example: true, required: false })
  @IsBoolean()
  @IsOptional()
  isPrimaryDecisionMaker?: boolean;

  @ApiProperty({ description: 'URL tệp chữ ký số hoặc ảnh chữ ký đại diện', example: 'https://cdn.alphacapital.vn/signatures/nghia.png', required: false })
  @IsString()
  @IsOptional()
  signatureFileUrl?: string;

  @ApiProperty({ description: 'Ngày bắt đầu nhiệm kỳ (YYYY-MM-DD)', example: '2023-01-01', required: false })
  @IsString()
  @IsOptional()
  startDate?: string;

  @ApiProperty({ description: 'Ngày kết thúc nhiệm kỳ (YYYY-MM-DD)', example: '2028-01-01', required: false })
  @IsString()
  @IsOptional()
  endDate?: string;

  @ApiProperty({ description: 'Ghi chú bổ sung', example: 'Nhiệm kỳ 5 năm tái cử lần thứ nhất.', required: false })
  @IsString()
  @IsOptional()
  notes?: string;
}

export class UpdateRepresentativeDto {
  @ApiProperty({ description: 'Họ và tên của người đại diện', example: 'Trần Đại Nghĩa', required: false })
  @IsString()
  @IsOptional()
  fullName?: string;

  @ApiProperty({ description: 'Chức danh, vị trí của người đại diện', example: 'Tổng Giám Đốc', required: false })
  @IsString()
  @IsOptional()
  position?: string;

  @ApiProperty({ description: 'Chứng minh nhân dân / Căn cước công dân', example: '001095039281', required: false })
  @IsString()
  @IsOptional()
  idNumber?: string;

  @ApiProperty({ description: 'Ngày cấp CMND/CCCD (Định dạng YYYY-MM-DD)', example: '2022-10-15', required: false })
  @IsString()
  @IsOptional()
  idIssueDate?: string;

  @ApiProperty({ description: 'Nơi cấp CMND/CCCD', example: 'Cục Cảnh sát Quản lý hành chính', required: false })
  @IsString()
  @IsOptional()
  idIssuePlace?: string;

  @ApiProperty({ description: 'Số điện thoại', example: '0901234567', required: false })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({ description: 'Địa chỉ hòm thư email', example: 'nghia.tran@alphacapital.vn', required: false })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiProperty({ description: 'Có phải là người đại diện pháp luật', example: true, required: false })
  @IsBoolean()
  @IsOptional()
  isLegalRepresentative?: boolean;

  @ApiProperty({ description: 'Có phải là người ra quyết định chính', example: true, required: false })
  @IsBoolean()
  @IsOptional()
  isPrimaryDecisionMaker?: boolean;

  @ApiProperty({ description: 'URL chữ ký', example: 'https://cdn.alphacapital.vn/signatures/nghia.png', required: false })
  @IsString()
  @IsOptional()
  signatureFileUrl?: string;

  @ApiProperty({ description: 'Ngày bắt đầu (YYYY-MM-DD)', example: '2023-01-01', required: false })
  @IsString()
  @IsOptional()
  startDate?: string;

  @ApiProperty({ description: 'Ngày kết thúc (YYYY-MM-DD)', example: '2028-01-01', required: false })
  @IsString()
  @IsOptional()
  endDate?: string;

  @ApiProperty({ description: 'Ghi chú', example: 'Nhiệm kỳ 5 năm.', required: false })
  @IsString()
  @IsOptional()
  notes?: string;
}

export class CreateMajorShareholderDto {
  @ApiProperty({ description: 'Tên cổ đông lớn', example: 'Nguyễn Minh Hoàng' })
  @IsString()
  @IsNotEmpty()
  shareholderName: string;

  @ApiProperty({ description: 'Phân loại cổ đông', example: 'individual', required: false })
  @IsString()
  @IsOptional()
  shareholderType?: string; // individual, organization

  @ApiProperty({ description: 'Tỷ lệ sở hữu vốn (%)', example: 35.5 })
  @IsNumber()
  ownershipPercentage: number;

  @ApiProperty({ description: 'Tổng lượng vốn đầu tư thực tế (VND)', example: 150000000000, required: false })
  @IsNumber()
  @IsOptional()
  investedAmount?: number;

  @ApiProperty({ description: 'Mối quan hệ chính hoặc ghi chú khác', example: 'Đồng sáng lập Alpha Capital', required: false })
  @IsString()
  @IsOptional()
  relationshipNote?: string;
}

export class CreateDecisionMakingDto {
  @ApiProperty({ description: 'Hình thức cấu trúc tổ chức', example: 'board', required: false })
  @IsString()
  @IsOptional()
  structureType?: string; // individual, board, committee, family

  @ApiProperty({ description: 'UUID Người quyết định cấp 1', example: '5dfbe1d4-86a0-410a-b28e-8a033da07d9e', required: false })
  @IsUUID('4')
  @IsOptional()
  primaryDecisionMakerId?: string;

  @ApiProperty({ description: 'UUID Người quyết định cấp 2', example: 'bcb705ce-3f41-4712-aef1-38290f97121c', required: false })
  @IsUUID('4')
  @IsOptional()
  secondaryDecisionMakerId?: string;

  @ApiProperty({ description: 'Hạn mức phê duyệt tối đa không cần thông qua hội đồng (VND)', example: 5000000000, required: false })
  @IsNumber()
  @IsOptional()
  approvalLimit?: number;

  @ApiProperty({ description: 'Có yêu cầu ý kiến hội dồng quản trị đại diện', example: false, required: false })
  @IsBoolean()
  @IsOptional()
  requiresBoardApproval?: boolean;

  @ApiProperty({ description: 'Có yêu cầu duyệt từ đại hội đồng cổ đông lớn', example: true, required: false })
  @IsBoolean()
  @IsOptional()
  requiresShareholderApproval?: boolean;

  @ApiProperty({ description: 'Ngưỡng biểu quyết thông qua tối thiểu (%)', example: 65, required: false })
  @IsNumber()
  @IsOptional()
  votingThreshold?: number;

  @ApiProperty({ description: 'Chi tiết quy trình phê duyệt hoặc ghi chú đặc thù', example: 'Ký duyệt 2 lớp cho các khoản vay trên 1 tỷ.', required: false })
  @IsString()
  @IsOptional()
  notes?: string;

  @ApiProperty({ description: 'Ngày quy trình có hiệu lực (YYYY-MM-DD)', example: '2024-05-01', required: false })
  @IsString()
  @IsOptional()
  effectiveDate?: string;
}

export class CreateClientDto {
  @ApiProperty({ description: 'Mã khách hàng tự quản', example: 'CLI-ALPHA' })
  @IsString()
  @IsNotEmpty()
  clientCode: string;

  @ApiProperty({ description: 'Tên hiển thị đầy đủ của Khách hàng', example: 'Alpha Capital Partners' })
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @ApiProperty({ description: 'Phân loại pháp nhân', example: 'organization' })
  @IsString()
  @IsNotEmpty()
  type: string; // individual, organization, family_office, trust, fund

  @ApiProperty({ description: 'Mã số thuế', example: '010123567-009', required: false })
  @IsString()
  @IsOptional()
  taxCode?: string;

  @ApiProperty({ description: 'Địa chỉ hòm thư liên hệ chính', example: 'investors@alphacapital.vn', required: false })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiProperty({ description: 'Số điện thoại', example: '+842838251234', required: false })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({ description: 'Địa chỉ trụ sở chính hoặc thường trú', example: 'Tòa nhà Alpha, Quận 1, TP. HCM', required: false })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiProperty({ description: 'Lĩnh vực kinh doanh trọng yếu', example: 'Quản lý quỹ đầu tư tư nhân', required: false })
  @IsString()
  @IsOptional()
  industry?: string;

  @ApiProperty({ description: 'Ghi chú tổng quát', example: 'Khách hàng quan trọng có AUM quản trị mức lớn.', required: false })
  @IsString()
  @IsOptional()
  notes?: string;

  @ApiProperty({ description: 'Trạng thái tài khoản', example: 'active', required: false })
  @IsString()
  @IsOptional()
  status?: string;

  @ApiProperty({ type: [CreateRepresentativeDto], required: false })
  @IsArray()
  @ValidateNested({ friendships: true, each: true })
  @Type(() => CreateRepresentativeDto)
  @IsOptional()
  representatives?: CreateRepresentativeDto[];

  @ApiProperty({ type: [CreateMajorShareholderDto], required: false })
  @IsArray()
  @ValidateNested({ friendships: true, each: true })
  @Type(() => CreateMajorShareholderDto)
  @IsOptional()
  majorShareholders?: CreateMajorShareholderDto[];

  @ApiProperty({ type: CreateDecisionMakingDto, required: false })
  @ValidateNested({ friendships: true })
  @Type(() => CreateDecisionMakingDto)
  @IsOptional()
  decisionMaking?: CreateDecisionMakingDto;

  @ApiProperty({ description: 'ID của nhân sự quản lý (Relationship Manager / Team Lead)', example: 'a1b2c3d4-e5f6-7a8b-9c0d-1eef2a3b4c5d', required: false })
  @IsString()
  @IsOptional()
  relationshipManagerId?: string;
}

export class UpdateClientDto {
  @ApiProperty({ description: 'ID của nhân sự quản lý (Relationship Manager / Team Lead)', example: 'a1b2c3d4-e5f6-7a8b-9c0d-1eef2a3b4c5d', required: false })
  @IsString()
  @IsOptional()
  relationshipManagerId?: string;

  @ApiProperty({ description: 'Mã khách hàng tự quản', example: 'CLI-ALPHA-VIP', required: false })
  @IsString()
  @IsOptional()
  clientCode?: string;

  @ApiProperty({ description: 'Tên hiển thị đầy đủ', example: 'Alpha Capital Holding', required: false })
  @IsString()
  @IsOptional()
  fullName?: string;

  @ApiProperty({ description: 'Phân loại', example: 'family_office', required: false })
  @IsString()
  @IsOptional()
  type?: string;

  @ApiProperty({ description: 'Mã số thuế', example: '010123567-009', required: false })
  @IsString()
  @IsOptional()
  taxCode?: string;

  @ApiProperty({ description: 'Hòm thư liên hệ', example: 'contact@alphacapital.vn', required: false })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiProperty({ description: 'Số điện thoại', example: '+842838251234', required: false })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({ description: 'Địa chỉ thường trú', example: 'Tòa nhà Alpha, Quận 1, TP. HCM', required: false })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiProperty({ description: 'Lĩnh vực kinh doanh', example: 'Gia tộc đầu tư mạo hiểm', required: false })
  @IsString()
  @IsOptional()
  industry?: string;

  @ApiProperty({ description: 'Ghi chú', example: 'Đã nâng cấp lên gói VIP.', required: false })
  @IsString()
  @IsOptional()
  notes?: string;

  @ApiProperty({ description: 'Trạng thái', example: 'active', required: false })
  @IsString()
  @IsOptional()
  status?: string;
}
