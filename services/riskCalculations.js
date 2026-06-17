// Services for calculating financial risk metrics

// DSCR: Debt Service Coverage Ratio
export function calculateDSCR(netOperatingIncome, totalDebtService) {
  if (!totalDebtService || totalDebtService === 0) return Infinity;
  return netOperatingIncome / totalDebtService;
}

// ICR: Interest Coverage Ratio
export function calculateICR(netOperatingIncome, interestExpense) {
  if (!interestExpense || interestExpense === 0) return Infinity;
  return netOperatingIncome / interestExpense;
}

// LTV: Loan-to-Value Ratio (%)
export function calculateLTV(loanBalance, collateralValue) {
  if (!collateralValue || collateralValue === 0) return Infinity;
  return (loanBalance / collateralValue) * 100;
}

// Debt Yield (%)
export function calculateDebtYield(netOperatingIncome, loanBalance) {
  if (!loanBalance || loanBalance === 0) return Infinity;
  return (netOperatingIncome / loanBalance) * 100;
}

// VaR Historical Simulation
export function calculateHistoricalVaR(dailyReturnsArray, confidenceLevel = 0.95) {
  if (!Array.isArray(dailyReturnsArray) || dailyReturnsArray.length < 5) {
    return 0; // "Chưa đủ dữ liệu" represented as 0
  }
  // dailyReturnsArray: array of historical daily returns e.g. [-0.02, 0.01, ...]
  const sorted = [...dailyReturnsArray].sort((a, b) => a - b);
  const index = Math.floor((1 - confidenceLevel) * sorted.length);
  return sorted[index];
}

// VaR Parametric Value-at-Risk
export function calculateParametricVaR(portfolioValue, volatility, confidenceLevel = 0.95) {
  // Z-score: 1.645 for 95%, 2.326 for 99%
  const zScore = confidenceLevel === 0.95 ? 1.645 : 2.326;
  return portfolioValue * zScore * volatility;
}

// Expected Loss
export function calculateExpectedLoss(probabilityDefault, lossGivenDefault, exposureAtDefault) {
  return probabilityDefault * lossGivenDefault * exposureAtDefault;
}

// Risk-Weighted Assets (RWA)
export function calculateRWA(exposureAtDefault, riskWeightFactor) {
  // riskWeightFactor in decimal (e.g. 0.75 for Basel 75% risk weight)
  return exposureAtDefault * riskWeightFactor;
}

// Credit Exposure
export function calculateCreditExposure(currentValue, potentialFutureExposure) {
  return currentValue + potentialFutureExposure;
}

// Concentration Risk (%)
export function calculateConcentrationRisk(largestAssetValue, totalAUM) {
  if (!totalAUM || totalAUM === 0) return 0;
  return (largestAssetValue / totalAUM) * 100;
}

// Cross-entity Exposure Matrix
export function buildExposureMatrix(entities, transactions) {
  // entities: list of entities (id, name, etc.)
  // transactions: list of transactions (from_entity, to_entity, amount)
  const matrix = {};
  
  entities.forEach(e => { 
    matrix[e.id] = {}; 
    entities.forEach(e2 => { 
      matrix[e.id][e2.id] = 0; 
    }); 
  });
  
  transactions.forEach(t => {
    if (matrix[t.from_entity] && matrix[t.from_entity][t.to_entity] !== undefined) {
      matrix[t.from_entity][t.to_entity] += t.amount;
    }
  });
  
  return matrix;
}

// Shocked DSCR (Stress Test)
export function calculateShockedDSCR(noi, revenueDeclinePct, debt, interestRateShockPct) {
  const shockedNoi = noi * (1 - revenueDeclinePct / 100);
  const shockedDebtService = debt * (1 + interestRateShockPct / 100);
  if (!shockedDebtService || shockedDebtService === 0) return Infinity;
  return shockedNoi / shockedDebtService;
}

// Liquidity Runway (months)
export function calculateLiquidityRunway(cash, liquidAssets, monthlyBurnRate) {
  if (!monthlyBurnRate || monthlyBurnRate === 0) return Infinity;
  return (cash + liquidAssets) / monthlyBurnRate;
}

// Portfolio Yield Shock
export function calculatePortfolioYieldShock(currentYield, duration, rateShockPct) {
  // Current Yield - (Duration * delta Rate)
  // rateShockPct as decimal or percentage. If rateShockPct is in %, deltaRate is rateShockPct / 100
  return currentYield - (duration * (rateShockPct / 100));
}

// Volatility: standard deviation of returns
export function calculateVolatility(returns) {
  if (!Array.isArray(returns) || returns.length < 2) return 0;
  const mean = returns.reduce((sum, val) => sum + val, 0) / returns.length;
  const squaredDiffs = returns.map(val => Math.pow(val - mean, 2));
  const variance = squaredDiffs.reduce((sum, val) => sum + val, 0) / (returns.length - 1);
  return Math.sqrt(variance);
}

// Pearson Correlation Coefficient between two return series
export function calculateCorrelation(returns1, returns2) {
  if (!Array.isArray(returns1) || !Array.isArray(returns2) || returns1.length !== returns2.length || returns1.length < 2) {
    return 0;
  }
  const mean1 = returns1.reduce((sum, val) => sum + val, 0) / returns1.length;
  const mean2 = returns2.reduce((sum, val) => sum + val, 0) / returns2.length;
  
  let num = 0;
  let den1 = 0;
  let den2 = 0;
  
  for (let i = 0; i < returns1.length; i++) {
    const diff1 = returns1[i] - mean1;
    const diff2 = returns2[i] - mean2;
    num += diff1 * diff2;
    den1 += diff1 * diff1;
    den2 += diff2 * diff2;
  }
  
  if (den1 === 0 || den2 === 0) return 0;
  return num / Math.sqrt(den1 * den2);
}

