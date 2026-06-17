export interface Transaction {
  id?: string;
  from_entity?: string;
  to_entity?: string;
  amount?: number;
  date?: string;
}

export interface Entity {
  id: string;
  name: string;
}

/**
 * Calculates inter-entity exposure matrix client-side using transacted flows
 */
export function calculateExposureMatrix(transactions: any[], entities: Entity[]) {
  const matrix: Record<string, Record<string, number>> = {};
  
  entities.forEach(e => {
    matrix[e.id] = {};
    entities.forEach(e2 => { 
      matrix[e.id][e2.id] = 0; 
    });
  });
  
  transactions.forEach(t => {
    const from = t.from_entity || t.fromEntity || t.source;
    const to = t.to_entity || t.toEntity || t.destination;
    const amt = parseFloat(t.amount) || 0;
    
    if (from && to && matrix[from] && matrix[from][to] !== undefined) {
      matrix[from][to] += amt;
    }
  });
  
  return matrix;
}

/**
 * Calculates Value-at-Risk (VaR) using historic or default return sequences
 */
export function calculateVaR(returns: number[], confidenceLevel = 0.95): number {
  if (!returns || returns.length === 0) return 0;
  
  const sorted = [...returns].sort((a, b) => a - b);
  // Index matches the percentile corresponding to (1 - confidenceLevel)
  const index = Math.floor((1 - confidenceLevel) * sorted.length);
  return sorted[Math.max(0, Math.min(index, sorted.length - 1))];
}

/**
 * Computes Debt Service Coverage Ratio (DSCR)
 */
export function calculateDSCR(noi: number, debtService: number): number {
  if (!debtService || debtService === 0) return Infinity;
  return noi / debtService;
}

/**
 * Computes Loan-To-Value (LTV) ratio represented as percentage
 */
export function calculateLTV(loanBalance: number, collateralValue: number): number {
  if (!collateralValue || collateralValue === 0) return Infinity;
  return (loanBalance / collateralValue) * 100;
}

/**
 * Calculate client-side offline DSCR list for obligations
 */
export function calculateOfflineDSCR(obligations: any[], defaultNoi = 150000) {
  return obligations.map(ob => {
    const value = ob.valueVND || ob.amount || 1;
    // Mocking an approximate debt service based on ob.valueVND
    const simulatedDebtService = value * 0.08; 
    const calculatedDSCR = calculateDSCR(defaultNoi, simulatedDebtService);
    
    return {
      ...ob,
      calculatedDSCR: calculatedDSCR === Infinity ? 1.5 : calculatedDSCR,
    };
  });
}
