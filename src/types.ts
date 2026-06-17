export interface Asset {
  id: string;
  name: string;
  type: string;
  value: number;
  performance: number; // e.g. 18.5 for +18.5%
  manager: {
    name: string;
    initials: string;
  };
  iconType: 'building' | 'chart' | 'diamond' | 'map' | 'bank';
}

export interface MonthlyAUM {
  month: string;
  aum: number;
  barValue: number;
  isCurrent?: boolean;
}

export interface CashflowData {
  month: string;
  inflow: number;
  outflow: number;
  net: number;
}

export interface SummaryStats {
  totalAUM: number;
  aumGrowth: number;
  riskIndex: 'safe' | 'medium' | 'high';
  riskScore: number; // 0 to 100 for visual marker placement
  allocation: {
    realEstate: number;
    privateEquity: number;
    cashEquivalents: number;
  };
  nextMeeting: string;
  verificationStatus: number; // e.g. 98.2
}

export interface AssetMonthlyPNL {
  id: string;
  assetId: string;
  month: string; // YYYY-MM-01
  revenue: number;
  expense: number;
  profit: number; // auto-calculated
  cashflow: number;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}
