import { z } from 'zod';

// Schema for an Asset Owner entry
export const assetOwnerSchema = z.object({
  id: z.string().uuid().optional(),
  ownerType: z.enum(['client', 'company', 'individual', 'fund', 'external']),
  ownerId: z.string().min(1, 'Vui lòng chọn chủ sở hữu hoặc gắn ID'),
  ownerName: z.string().min(1, 'Tên chủ sở hữu không được để trống'),
  ownershipPercentage: z.coerce.number()
    .min(0, 'Tỷ lệ sở hữu tối thiểu là 0%')
    .max(100, 'Tỷ lệ sở hữu tối đa là 100%'),
  isPrimary: z.boolean().default(false),
  notes: z.string().optional().default(''),
});

// Schema for adding a cross-ownership parent-child network link
export const ownershipLinkSchema = z.object({
  parentEntityId: z.string().uuid('ID thực thể mẹ phải đúng định dạng UUID'),
  parentEntityType: z.enum(['client', 'asset']),
  childEntityId: z.string().uuid('ID thực thể con phải đúng định dạng UUID'),
  childEntityType: z.enum(['client', 'asset']),
  ownershipPercentage: z.coerce.number()
    .min(0.01, 'Tỷ lệ sở hữu phải lớn hơn 0')
    .max(100, 'Tỷ lệ sở hữu tối đa là 100%'),
  relationshipType: z.string().default('owns'), // owns, invests, controls, influences
  notes: z.string().optional().default(''),
});

// Main Asset Schema
export const assetSchema = z.object({
  id: z.string().uuid().optional(),
  assetCode: z.string().min(1, 'Mã tài sản không được để trống'),
  name: z.string().min(1, 'Tên tài sản không được để trống'),
  type: z.enum(['real_estate', 'equity', 'bond', 'cash', 'infrastructure', 'other']),
  value: z.coerce.number().positive('Định giá hiện tại phải lớn hơn 0'),
  noi: z.coerce.number().nonnegative('Thu nhập ròng (NOI) không được âm').default(0),
  loanBalance: z.coerce.number().nonnegative('Dư nợ vay không được âm').default(0),
  collateralValue: z.coerce.number().nonnegative('Giá trị tài sản bảo đảm không được âm').default(0),
  acquisitionDate: z.string().min(1, 'Ngày sở hữu không được để trống'),
  location: z.string().min(1, 'Vị trí địa lý không được để trống'),
  description: z.string().optional().default(''),
  status: z.string().default('active'),
  
  // Directly tied owners
  assetOwners: z.array(assetOwnerSchema).default([]),
});

export type AssetFormData = z.infer<typeof assetSchema>;
export type AssetOwnerFormData = z.infer<typeof assetOwnerSchema>;
export type OwnershipLinkFormData = z.infer<typeof ownershipLinkSchema>;
