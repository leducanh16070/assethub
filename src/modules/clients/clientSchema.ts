import { z } from 'zod';
import { clientApi } from './clientApi';

// Email validator helper
const emailSchema = z.string().email('Email không đúng định dạng');

// Representative schema for Tab 2
export const representativeSchema = z.object({
  id: z.string().uuid().optional(),
  fullName: z.string().min(1, 'Họ tên người đại diện không được để trống'),
  position: z.string().min(1, 'Chức vụ không được để trống'),
  idNumber: z.string().min(9, 'Số CMND/CCCD phải có ít nhất 9 ký tự'),
  idIssueDate: z.string().min(1, 'Ngày cấp không được để trống'),
  idIssuePlace: z.string().min(1, 'Nơi cấp không được để trống'),
  phone: z.string().min(10, 'Số điện thoại phải có ít nhất 10 số'),
  email: emailSchema,
  isLegalRepresentative: z.boolean().default(false),
  isPrimaryDecisionMaker: z.boolean().default(false),
});

// Major Shareholder schema for Tab 3
export const majorShareholderSchema = z.object({
  id: z.string().uuid().optional(),
  shareholderName: z.string().min(1, 'Tên cổ đông không được để trống'),
  ownershipPercentage: z.coerce.number()
    .min(0, 'Tỷ lệ sở hữu phải lớn hơn hoặc bằng 0')
    .max(100, 'Tỷ lệ sở hữu không được lớn hơn 100'),
  investedAmount: z.coerce.number().min(0, 'Số tiền đầu tư phải lớn hơn hoặc bằng 0'),
  relationshipNote: z.string().optional().default(''),
});

// Decision Making Structure schema for Tab 4
export const decisionMakingSchema = z.object({
  structureType: z.string().min(1, 'Vui lòng chọn loại hình cấu trúc'), // individual, board, committee, family
  primaryDecisionMakerId: z.string().optional().nullable(),
  secondaryDecisionMakerId: z.string().optional().nullable(),
  approvalLimit: z.coerce.number().positive('Hạn mức phê duyệt phải là số dương'),
  requiresBoardApproval: z.boolean().default(false),
  requiresShareholderApproval: z.boolean().default(false),
  votingThreshold: z.coerce.number().min(0).max(100).default(50),
  notes: z.string().optional().default(''),
  effectiveDate: z.string().optional().default(''),
});

// Main Client Full schema combining them
export const clientSchema = z.object({
  id: z.string().uuid().optional(),
  clientCode: z.string().min(1, 'Mã khách hàng không được để trống'),
  fullName: z.string().min(1, 'Tên khách hàng không được để trống'),
  taxCode: z.string()
    .refine((val) => !val || /^\d{10}$|^\d{13}$|^\d{10}-\d{3}$/.test(val), {
      message: 'Mã số thuế không hợp lệ (phải gồm 10 hoặc 13 chữ số, hoặc định dạng 10số-3số)',
    })
    .optional()
    .nullable()
    .or(z.literal('')),
  type: z.string().min(1, 'Vui lòng chọn loại khách hàng'), // individual, organization, family_office, trust, fund
  email: emailSchema,
  phone: z.string().min(10, 'Số điện thoại phải có ít nhất 10 số'),
  address: z.string().min(1, 'Địa chỉ không được để trống'),
  industry: z.string().min(1, 'Lĩnh vực kinh doanh / Ngành nghề không được để trống'),
  notes: z.string().optional().default(''),
  status: z.string().default('active'),
  relationshipManagerId: z.string().optional().nullable().or(z.literal('')),
  
  // Relations
  representatives: z.array(representativeSchema).default([]),
  majorShareholders: z.array(majorShareholderSchema).default([]),
  decisionMaking: decisionMakingSchema,
});

export type ClientFormData = z.infer<typeof clientSchema>;
export type RepresentativeFormData = z.infer<typeof representativeSchema>;
export type MajorShareholderFormData = z.infer<typeof majorShareholderSchema>;
export type DecisionMakingFormData = z.infer<typeof decisionMakingSchema>;

/**
 * Async validator for checking if a clientCode is already taken.
 * Returns true if available, false if duplicate.
 */
export async function checkClientCodeAvailable(code: string, currentClientId?: string): Promise<boolean> {
  if (!code) return true;
  try {
    const isAvailable = await clientApi.checkCodeAvailable(code, currentClientId);
    return isAvailable;
  } catch (error) {
    console.error('Lỗi khi kiểm tra mã khách hàng:', error);
    return true; // Fallback to avoid blocking
  }
}
