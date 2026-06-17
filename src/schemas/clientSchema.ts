import { z } from 'zod';

// Basic info schema
export const clientInfoSchema = z.object({
  // Identification
  clientId: z.string().min(1, 'Mã khách hàng không được để trống'),
  fullName: z.string().min(1, 'Tên khách hàng không được để trống'),
  shortName: z.string().optional().default(''),
  avatar: z.string().optional().default(''), // URL to avatar
  
  // Classification
  clientType: z.enum(['individual', 'organization', 'family_office', 'trust', 'fund']),
  segment: z.enum(['UHNW', 'HNW', 'Mass', 'Institutional']),
  status: z.enum(['active', 'inactive', 'pending', 'blacklisted']).default('active'),
  
  // Contact details
  email: z.string().email('Email không hợp lệ'),
  phone: z.string().min(10, 'Số điện thoại không hợp lệ'),
  alternatePhone: z.string().optional().default(''),
  fax: z.string().optional().default(''),
  website: z.string().optional().default(''),
  
  // Address
  address: z.object({
    street: z.string().default(''),
    ward: z.string().default(''),
    district: z.string().default(''),
    city: z.string().default(''),
    country: z.string().default('Vietnam'),
    postalCode: z.string().optional().default(''),
  }),
  
  // Dates
  incorporationDate: z.string().optional().default(''), // For organization
  birthDate: z.string().optional().default(''), // For individual
  anniversaryDate: z.string().optional().default(''), // Milestone date
});

// Legal and KYC schema
export const kycSchema = z.object({
  taxCode: z.string().optional().default(''),
  businessLicense: z.string().optional().default(''),
  businessLicenseFile: z.string().optional().default(''),
  representativeName: z.string().optional().default(''),
  representativePosition: z.string().optional().default(''),
  representativeIdNumber: z.string().optional().default(''),
  representativeIdIssueDate: z.string().optional().default(''),
  representativeIdIssuePlace: z.string().optional().default(''),
  representativeIdFile: z.string().optional().default(''),
  
  // Legal documents array
  legalDocuments: z.array(z.object({
    name: z.string().default(''),
    type: z.enum(['charter', 'license', 'certificate', 'contract']).default('contract'),
    fileUrl: z.string().default(''),
    issueDate: z.string().default(''),
    expiryDate: z.string().optional().default(''),
  })).optional().default([]),
  
  // Business fields
  industry: z.string().optional().default(''),
  subIndustry: z.string().optional().default(''),
  businessSector: z.array(z.string()).optional().default([]),
  
  // Legal status
  complianceStatus: z.enum(['compliant', 'pending', 'violation', 'under_review']).default('compliant'),
  pepStatus: z.boolean().default(false), // Politically Exposed Person status
  sanctionStatus: z.boolean().default(false), // Sanctioned list check
  blacklistReason: z.string().optional().default(''),
});

// Governance schema
export const governanceSchema = z.object({
  // Board of Directors
  boardOfDirectors: z.array(z.object({
    name: z.string().default(''),
    position: z.string().default(''),
    appointmentDate: z.string().default(''),
    phone: z.string().optional().default(''),
    email: z.string().optional().default(''),
    ownership: z.coerce.number().min(0).max(100).optional().default(0), // % owned
    isSignatory: z.boolean().default(false), // Legally allowed to sign?
    signatureFile: z.string().optional().default(''),
  })).optional().default([]),
  
  // Executives
  executiveTeam: z.array(z.object({
    name: z.string().default(''),
    title: z.string().default(''),
    since: z.string().default(''),
    phone: z.string().default(''),
    email: z.string().default(''),
    responsibilities: z.string().optional().default(''),
  })).optional().default([]),
  
  // Major Shareholders (>5%)
  majorShareholders: z.array(z.object({
    name: z.string().default(''),
    ownership: z.coerce.number().default(0),
    nationality: z.string().default('Vietnam'),
    relationship: z.string().optional().default(''),
  })).optional().default([]),
  
  // Decision makers structure
  decisionMaking: z.object({
    structure: z.enum(['individual', 'board', 'committee', 'family']).default('individual'),
    primaryDecisionMaker: z.string().default(''),
    secondaryDecisionMaker: z.string().optional().default(''),
    approvalLimit: z.coerce.number().optional().default(0), // approval limit VND
    notes: z.string().optional().default(''),
  }).optional().default({
    structure: 'individual',
    primaryDecisionMaker: '',
    secondaryDecisionMaker: '',
    approvalLimit: 0,
    notes: '',
  }),
  
  // Organizational chart document
  orgChartFile: z.string().optional().default(''),
});

// Financials and Banking schema
export const bankingSchema = z.object({
  // Bank accounts
  bankAccounts: z.array(z.object({
    bankName: z.string().default(''),
    branch: z.string().default(''),
    accountNumber: z.string().default(''),
    accountName: z.string().default(''),
    currency: z.string().default('VND'),
    isPrimary: z.boolean().default(false),
    swiftCode: z.string().optional().default(''),
    iban: z.string().optional().default(''),
  })).optional().default([]),
  
  // Payment terms
  paymentTerms: z.string().optional().default(''),
  creditLimit: z.coerce.number().optional().default(0),
  outstandingDebt: z.coerce.number().default(0),
  
  // Assets and allocation
  totalAUM: z.coerce.number().default(0), // Assets under management USD/VND
  assetAllocation: z.object({
    realEstate: z.coerce.number().default(0),
    equities: z.coerce.number().default(0),
    fixedIncome: z.coerce.number().default(0),
    alternatives: z.coerce.number().default(0),
    cash: z.coerce.number().default(0),
  }).optional().default({
    realEstate: 0,
    equities: 0,
    fixedIncome: 0,
    alternatives: 0,
    cash: 0,
  }),
});

// Relationship management schema
export const relationshipSchema = z.object({
  // Manager matching
  relationshipManagerId: z.string().min(1, 'Chọn người quản lý'),
  assistantManagerId: z.string().optional().default(''),
  
  // Relationship stats
  sinceDate: z.string().default(() => new Date().toISOString().split('T')[0]),
  introductionSource: z.string().optional().default(''),
  previousFirm: z.string().optional().default(''),
  
  // Service level priority
  priority: z.enum(['platinum', 'gold', 'silver', 'bronze']).default('silver'),
  lastContactDate: z.string().optional().default(''),
  nextContactDate: z.string().optional().default(''),
  contactFrequency: z.enum(['daily', 'weekly', 'monthly', 'quarterly']).default('monthly'),
  
  // In-house notations
  internalNotes: z.string().optional().default(''),
  riskNotes: z.string().optional().default(''),
  complianceNotes: z.string().optional().default(''),
});

// Risk profile schema
export const riskProfileSchema = z.object({
  riskTolerance: z.enum(['conservative', 'moderate', 'aggressive', 'very_aggressive']).default('moderate'),
  investmentHorizon: z.enum(['short', 'medium', 'long', 'very_long']).default('medium'),
  liquidityNeeds: z.enum(['low', 'medium', 'high']).default('medium'),
  esgPreference: z.boolean().default(false),
  restrictedSectors: z.array(z.string()).optional().default([]),
  riskScore: z.coerce.number().min(0).max(100).default(50),
});

// Combined total client full information schema
export const clientFullSchema = z.object({
  ...clientInfoSchema.shape,
  ...kycSchema.shape,
  ...governanceSchema.shape,
  ...bankingSchema.shape,
  ...relationshipSchema.shape,
  ...riskProfileSchema.shape,
});

export type ClientFullFormData = z.infer<typeof clientFullSchema>;
