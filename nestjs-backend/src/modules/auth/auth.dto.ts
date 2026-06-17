import { IsString, IsEmail, IsNotEmpty, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ description: 'Địa chỉ email đăng nhập', example: 'admin@assethub.com' })
  @IsEmail({}, { message: 'Định dạng email không chính xác.' })
  @IsNotEmpty({ message: 'Vui lòng cung cấp email liên kết.' })
  email: string;

  @ApiProperty({ description: 'Mật khẩu bảo mật', example: 'admin123' })
  @IsString()
  @IsNotEmpty({ message: 'Vui lòng cung cấp mật khẩu đăng nhập.' })
  password: string;
}

export class RefreshTokenDto {
  @ApiProperty({ description: 'Refresh token có hiệu lực trong vòng 7 ngày', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' })
  @IsString()
  @IsNotEmpty({ message: 'Vui lòng cung cấp refresh token.' })
  refreshToken: string;
}

export class ChangePasswordDto {
  @ApiProperty({ description: 'Mật khẩu hiện tại của bạn', example: 'OldPassWord123' })
  @IsString()
  @IsNotEmpty({ message: 'Vui lòng cung cấp mật khẩu cũ.' })
  oldPassword: string;

  @ApiProperty({ description: 'Mật khẩu mới dự định cập nhật (tối thiểu 6 ký tự)', example: 'SecureNewPassword456!' })
  @IsString()
  @MinLength(6, { message: 'Mật khẩu mới phải đạt tối thiểu 6 ký tự.' })
  @IsNotEmpty({ message: 'Vui lòng cung cấp mật khẩu mới.' })
  newPassword: string;
}
