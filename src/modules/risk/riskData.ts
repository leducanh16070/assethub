// Daily returns for VaR (252 day simulation)
export const mockDailyReturns = (() => {
  const arr: number[] = [];
  // Standard normal distribution approximations for daily returns matching realistic stock/portfolio behavior
  for (let i = 0; i < 252; i++) {
    const rawVal = Math.sin(i * 1.5) * 0.015 + Math.cos(i * 0.7) * 0.005;
    arr.push(parseFloat(rawVal.toFixed(4)));
  }
  return arr;
})();

// Dữ liệu cho Exposure Matrix
export const mockEntities = [
  { id: 'A', name: 'Entity A' },
  { id: 'B', name: 'Entity B' },
  { id: 'C', name: 'Entity C' },
  { id: 'D', name: 'Entity D' },
  { id: 'E', name: 'Entity E' },
  { id: 'F', name: 'Entity F' },
];

export const mockTransactions = [
  { from_entity: 'A', to_entity: 'B', amount: 50 },
  { from_entity: 'A', to_entity: 'C', amount: 30 },
  { from_entity: 'B', to_entity: 'A', amount: 20 },
  { from_entity: 'C', to_entity: 'D', amount: 40 },
  { from_entity: 'D', to_entity: 'B', amount: 15 },
  { from_entity: 'E', to_entity: 'F', amount: 60 },
  { from_entity: 'F', to_entity: 'C', amount: 25 },
  { from_entity: 'B', to_entity: 'E', amount: 35 },
];
