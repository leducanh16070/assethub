// schemas/reportSchema.ts
import { z } from 'zod';

export const projectReportSchema = z.object({
  id: z.string().optional(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
  createdBy: z.string().optional(),
  
  // Project Info
  projectCode: z.string().min(1, 'Mã dự án không được để trống'),
  projectName: z.string().min(1, 'Tên dự án không được để trống'),
  projectType: z.enum(['real_estate', 'infrastructure', 'private_equity', 'startup', 'fund', 'other']),
  projectStatus: z.enum(['planning', 'execution', 'operating', 'exited', 'suspended']).default('planning'),
  startDate: z.string().optional().default(''),
  expectedEndDate: z.string().optional().default(''),
  actualEndDate: z.string().optional().default(''),
  description: z.string().optional().default(''),
  location: z.string().optional().default(''),
  sector: z.string().optional().default(''),

  // Owner Info
  mainOwner: z.object({
    name: z.string().min(1, 'Tên chủ sở hữu không được để trống'),
    type: z.enum(['individual', 'company', 'fund', 'group']),
    taxCode: z.string().optional().default(''),
    address: z.string().optional().default(''),
    phone: z.string().optional().default(''),
    email: z.string().email('Email không hợp lệ').optional().or(z.literal('')),
    ownership: z.coerce.number().min(0).max(100).default(100),
  }),
  coOwners: z.array(z.object({
    name: z.string().default(''),
    type: z.enum(['individual', 'company', 'fund']).default('individual'),
    ownership: z.coerce.number().min(0).max(100).default(0),
    investedAmount: z.coerce.number().optional().default(0),
  })).optional().default([]),
  legalRepresentative: z.object({
    name: z.string().default(''),
    position: z.string().default(''),
    phone: z.string().default(''),
    email: z.string().email('Email không hợp lệ').optional().or(z.literal('')),
  }).optional().default({
    name: '',
    position: '',
    phone: '',
    email: ''
  }),

  // Financial Info
  totalInvestment: z.coerce.number().min(0, 'Tổng vốn đầu tư phải lớn hơn hoặc bằng 0'),
  investedCapital: z.coerce.number().min(0).default(0),
  outstandingCapital: z.coerce.number().min(0).default(0),
  totalRevenue: z.coerce.number().min(0).default(0),
  revenueBreakdown: z.object({
    sales: z.coerce.number().default(0),
    services: z.coerce.number().default(0),
    other: z.coerce.number().default(0),
  }).optional().default({
    sales: 0,
    services: 0,
    other: 0,
  }),
  totalExpenses: z.coerce.number().min(0).default(0),
  expenseBreakdown: z.object({
    operating: z.coerce.number().default(0),
    personnel: z.coerce.number().default(0),
    marketing: z.coerce.number().default(0),
    interest: z.coerce.number().default(0),
    depreciation: z.coerce.number().default(0),
    tax: z.coerce.number().default(0),
    other: z.coerce.number().default(0),
  }).optional().default({
    operating: 0,
    personnel: 0,
    marketing: 0,
    interest: 0,
    depreciation: 0,
    tax: 0,
    other: 0,
  }),
  grossProfit: z.coerce.number().default(0),
  operatingProfit: z.coerce.number().default(0),
  netProfit: z.coerce.number().default(0),
  profitMargin: z.coerce.number().default(0),
  roi: z.coerce.number().default(0),
  irr: z.coerce.number().default(0),
  paybackPeriod: z.coerce.number().default(0),

  // Evaluation
  overallScore: z.coerce.number().min(0).max(10).default(5),
  riskScore: z.coerce.number().min(0).max(10).default(5),
  potentialScore: z.coerce.number().min(0).max(10).default(5),
  strengths: z.array(z.string()).optional().default([]),
  weaknesses: z.array(z.string()).optional().default([]),
  opportunities: z.array(z.string()).optional().default([]),
  threats: z.array(z.string()).optional().default([]),
  recommendation: z.enum(['strong_buy', 'buy', 'hold', 'sell', 'strong_sell']).optional().default('hold'),
  actionPlan: z.string().optional().default(''),
  evaluatedBy: z.string().optional().default(''),
  evaluationDate: z.string().optional().default(''),

  // Risk
  riskLevel: z.enum(['low', 'medium', 'high', 'critical']).default('medium'),
  riskFactors: z.array(z.object({
    factor: z.string().default(''),
    impact: z.enum(['low', 'medium', 'high']).default('medium'),
    probability: z.coerce.number().min(0).max(100).default(50),
    mitigation: z.string().default(''),
  })).optional().default([]),
  marketRisk: z.coerce.number().min(0).max(100).default(50),
  financialRisk: z.coerce.number().min(0).max(100).default(50),
  operationalRisk: z.coerce.number().min(0).max(100).default(50),
  legalRisk: z.coerce.number().min(0).max(100).default(50),
  regulatoryRisk: z.coerce.number().min(0).max(100).default(50),

  // Documents
  documents: z.array(z.object({
    id: z.string().default(''),
    name: z.string().default(''),
    type: z.enum(['contract', 'report', 'financial', 'legal', 'other']).default('other'),
    fileUrl: z.string().default(''),
    uploadDate: z.string().default(''),
    uploadedBy: z.string().default(''),
  })).optional().default([]),

  // Periodic Report
  reports: z.array(z.object({
    period: z.string().default(''),
    date: z.string().default(''),
    revenue: z.coerce.number().default(0),
    expense: z.coerce.number().default(0),
    profit: z.coerce.number().default(0),
    notes: z.string().optional().default(''),
    fileUrl: z.string().optional().default(''),
  })).optional().default([]),
});

export type ProjectReportFormData = z.infer<typeof projectReportSchema>;
