import { IsString, IsNotEmpty, IsNumber, Min, IsOptional, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class InitiateTransferDto {
  @ApiProperty({ description: 'Số tài khoản thanh toán nguồn', example: '19035678129011' })
  @IsString()
  @IsNotEmpty()
  sourceAccountNumber: string;

  @ApiProperty({ description: 'Mã ngân hàng nhận (NAPAS-247 Standard)', example: 'VCB' })
  @IsString()
  @IsNotEmpty()
  destinationBankCode: string;

  @ApiProperty({ description: 'Số tài khoản người thụ hưởng thực tế', example: '0071000998811' })
  @IsString()
  @IsNotEmpty()
  destinationAccountNumber: string;

  @ApiProperty({ description: 'Tên đầy đủ của người hưởng thụ', example: 'PHAM MINH KHANG' })
  @IsString()
  @IsNotEmpty()
  destinationAccountName: string;

  @ApiProperty({ description: 'Số tiền thực hiện chuyển khoản', example: 120000000 })
  @IsNumber()
  @Min(5000, { message: 'Mức tiền tối thiểu trên cổng Napas là 5,000 VND.' })
  amount: number;

  @ApiProperty({ description: 'Nội dung thông báo chuyển khoản đi', example: 'AssetHub - Thanh Toan Hop Dong Dich Vu Thang 5' })
  @IsString()
  @IsNotEmpty()
  reference: string;

  @ApiProperty({ description: 'Mã xác thực giao dịch một lần OTP (6 số)', example: '889012' })
  @IsString()
  @Length(6, 6, { message: 'Mã xác minh OTP phải có độ dài đúng 6 số.' })
  otpPinCode: string;
}
