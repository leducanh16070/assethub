export class UpdateSalaryConfigDto {
  baseSalary: number;
  allowance: number;
  effectiveDate: string;
}

export class CreateCommissionConfigDto {
  commissionRate: number;
  commissionType: 'percent' | 'fixed';
  targetAmount: number;
  validFrom: string;
  validTo: string;
}

export class RecordCommissionPaymentDto {
  amount: number;
  period: string; // "MM/YYYY" format or quarter
  notes?: string;
}
