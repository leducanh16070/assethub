import * as calc from '../services/riskCalculations.js';
import { db } from '../services/db.js';

// Mock data for exposure matrix if not provided in database
const mockEntitiesList = [
  { id: 'A', name: 'Entity A' },
  { id: 'B', name: 'Entity B' },
  { id: 'C', name: 'Entity C' },
  { id: 'D', name: 'Entity D' },
  { id: 'E', name: 'Entity E' },
  { id: 'F', name: 'Entity F' },
];

const mockTransactionsList = [
  { from_entity: 'A', to_entity: 'B', amount: 50 },
  { from_entity: 'A', to_entity: 'C', amount: 30 },
  { from_entity: 'B', to_entity: 'A', amount: 20 },
  { from_entity: 'C', to_entity: 'D', amount: 40 },
  { from_entity: 'D', to_entity: 'B', amount: 15 },
  { from_entity: 'E', to_entity: 'F', amount: 60 },
  { from_entity: 'F', to_entity: 'C', amount: 25 },
  { from_entity: 'B', to_entity: 'E', amount: 35 },
];

// 252 Days of realistic daily returns for VaR calculations
const generateDailyReturns = () => {
  const returns = [];
  for (let i = 0; i < 252; i++) {
    const rawRandom = Math.sin(i * 1.5) * 0.015 + Math.cos(i * 0.7) * 0.005;
    returns.push(parseFloat(rawRandom.toFixed(4)));
  }
  return returns;
};
const defaultDailyReturns = generateDailyReturns();

// Controller handlers
export const calculateVaR = async (req, res) => {
  try {
    const { portfolioValue = 1240000000, returns, volatility = 0.12, confidenceLevel = 0.95, type = 'historical' } = req.body;
    
    const returnsArray = Array.isArray(returns) ? returns : defaultDailyReturns;
    
    let historicalVarVal = 0;
    let parametricVarVal = 0;
    
    // Historical
    historicalVarVal = calc.calculateHistoricalVaR(returnsArray, confidenceLevel);
    // Parametric value (volatility specified as standard deviation or default to 12%)
    parametricVarVal = calc.calculateParametricVaR(portfolioValue, volatility, confidenceLevel);
    
    res.json({
      success: true,
      parameters: {
        portfolioValue,
        confidenceLevel,
        type,
        volatility
      },
      results: {
        historicalPct: historicalVarVal,
        historicalValue: Math.abs(historicalVarVal * portfolioValue),
        parametricValue: parametricVarVal,
        parametricPct: parametricVarVal / portfolioValue
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const calculateDSCRHandler = async (req, res) => {
  try {
    const { noi, totalDebtService, interestExpense } = req.body;
    
    if (noi === undefined || totalDebtService === undefined) {
      return res.status(400).json({ success: false, error: 'Yêu cầu điền đầy đủ noi và totalDebtService.' });
    }
    
    const dscr = calc.calculateDSCR(Number(noi), Number(totalDebtService));
    const icr = interestExpense ? calc.calculateICR(Number(noi), Number(interestExpense)) : calc.calculateICR(Number(noi), Number(totalDebtService) * 0.6); // fallback approximation
    
    res.json({
      success: true,
      results: {
        dscr: dscr === Infinity ? 'Infinite' : parseFloat(dscr.toFixed(4)),
        icr: icr === Infinity ? 'Infinite' : parseFloat(icr.toFixed(4))
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const calculateLTVHandler = async (req, res) => {
  try {
    const { loanBalance, collateralValue, noi } = req.body;
    
    if (loanBalance === undefined || collateralValue === undefined) {
      return res.status(400).json({ success: false, error: 'Yêu cầu điền đầy đủ loanBalance và collateralValue.' });
    }
    
    const ltv = calc.calculateLTV(Number(loanBalance), Number(collateralValue));
    const debtYield = noi ? calc.calculateDebtYield(Number(noi), Number(loanBalance)) : null;
    
    res.json({
      success: true,
      results: {
        ltv: ltv === Infinity ? 'Infinite' : parseFloat(ltv.toFixed(2)),
        debtYield: debtYield === null ? null : (debtYield === Infinity ? 'Infinite' : parseFloat(debtYield.toFixed(2)))
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getExposureMatrix = async (req, res) => {
  try {
    const { entityId } = req.query;
    
    let entities = mockEntitiesList;
    let transactions = mockTransactionsList;
    
    // Build full matrix
    const matrix = calc.buildExposureMatrix(entities, transactions);
    
    // If specific entity requested, we can filter or highlight
    let resultMatrix = matrix;
    if (entityId) {
      resultMatrix = {};
      if (matrix[entityId]) {
        resultMatrix[entityId] = matrix[entityId];
      }
    }
    
    res.json({
      success: true,
      entities,
      transactions,
      matrix: resultMatrix
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const runStressTest = async (req, res) => {
  try {
    const {
      interestRateShock = 2.5, // 2.5% increase
      revenueDecline = 15,     // 15% decline
      noi = 4200000,           // default $4.2M
      debt = 3000000,          // default $3.0M DS
      cash = 10000000,         // default $10.0M
      liquidAssets = 12000000, // default $12.0M
      monthlyBurnRate = 1000000,// default $1.0M
      currentYield = 5.6,      // default 5.6%
      duration = 4.5           // default duration
    } = req.body;
    
    const shockedDscr = calc.calculateShockedDSCR(Number(noi), Number(revenueDecline), Number(debt), Number(interestRateShock));
    const runway = calc.calculateLiquidityRunway(Number(cash), Number(liquidAssets), Number(monthlyBurnRate));
    const portfolioYieldShocked = calc.calculatePortfolioYieldShock(Number(currentYield), Number(duration), Number(interestRateShock));
    
    res.json({
      success: true,
      inputs: {
        interestRateShock,
        revenueDecline,
        noi,
        debt,
        cash,
        liquidAssets,
        monthlyBurnRate,
        currentYield,
        duration
      },
      results: {
        shockedDscr: shockedDscr === Infinity ? 'Infinite' : parseFloat(shockedDscr.toFixed(2)),
        liquidityRunwayMonths: runway === Infinity ? 'Infinite' : parseFloat(runway.toFixed(1)),
        shockedPortfolioYield: parseFloat(portfolioYieldShocked.toFixed(1))
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getRiskDashboard = async (req, res) => {
  try {
    const clientId = req.params.clientId || req.query.clientId || 'vinh-thinh';
    
    // Seed/hash pseudo-randomness based on clientId to keep data realistic and persistent per-client
    let seed = 0;
    for (let i = 0; i < clientId.length; i++) {
      seed += clientId.charCodeAt(i);
    }
    
    const marketRiskVal = Math.round((seed % 40) + 35); // 35 - 75
    const liquidityRiskVal = Math.round(((seed * 7) % 35) + 20); // 20 - 55
    const legalRiskVal = Math.round(((seed * 13) % 25) + 10); // 10 - 35
    const operationalRiskVal = Math.round(((seed * 19) % 30) + 30); // 30 - 60
    
    const marketLevel = marketRiskVal > 65 ? 'Rất Cao' : marketRiskVal > 50 ? 'Cảnh báo' : 'Trung bình';
    const marketColor = marketRiskVal > 65 ? '#EF4444' : marketRiskVal > 50 ? '#F59E0B' : '#F97316';
    
    const liquidityLevel = liquidityRiskVal > 50 ? 'Cảnh báo' : liquidityRiskVal > 35 ? 'Trung bình' : 'Thấp';
    const liquidityColor = liquidityRiskVal > 50 ? '#EF4444' : liquidityRiskVal > 35 ? '#F97316' : '#10B981';

    const legalLevel = legalRiskVal > 40 ? 'Trung bình' : 'Thấp';
    const legalColor = legalRiskVal > 40 ? '#F97316' : '#10B981';

    const operationalLevel = operationalRiskVal > 50 ? 'Cảnh báo' : 'Trung bình';
    const operationalColor = operationalRiskVal > 50 ? '#F59E0B' : '#F97316';

    const valOffset = (seed % 15) - 7;
    
    res.json({
      success: true,
      clientId,
      lastUpdated: '14:32, Vừa cập nhật xong',
      systemStatus: `HỆ THỐNG PLUTUS • KHÁCH HÀNG: ${clientId.toUpperCase()}`,
      riskIndicators: {
        marketRisk: { value: marketRiskVal, level: marketLevel, color: marketColor, desc: 'Biến động thị trường phái sinh, tỷ giá & lãi suất thả nổi.' },
        liquidityRisk: { value: liquidityRiskVal, level: liquidityLevel, color: liquidityColor, desc: 'Dòng tiền ngắn hạn, tiến độ hoàn nghĩa vụ đáo hạn.' },
        legalRisk: { value: legalRiskVal, level: legalLevel, color: legalColor, desc: 'Danh mục cam kết điều khoản, pháp lý vận hành.' },
        operationalRisk: { value: operationalRiskVal, level: operationalLevel, color: operationalColor, desc: 'Hệ thống hạ tầng, bảo mật máy chủ & dịch vụ lõi.' }
      },
      exposureChartData: {
        ytd: [
          { month: 'JAN', value: Math.max(10, 45 + valOffset) }, { month: 'FEB', value: Math.max(10, 52 + valOffset) }, { month: 'MAR', value: Math.max(10, 48 + valOffset) },
          { month: 'APR', value: Math.max(10, 61 + valOffset) }, { month: 'MAY', value: Math.max(10, 58 + valOffset) }, { month: 'JUN', value: Math.max(10, 72 + valOffset) },
          { month: 'JUL', value: Math.max(10, 68 + valOffset) }, { month: 'AUG', value: Math.max(10, 75 + valOffset) }, { month: 'SEP', value: Math.max(10, 82 + valOffset) }
        ],
        '3m': [
          { month: 'JUL', value: Math.max(10, 68 + valOffset) }, { month: 'AUG', value: Math.max(10, 75 + valOffset) }, { month: 'SEP', value: Math.max(10, 82 + valOffset) }
        ],
        '1m': [
          { month: 'W1', value: Math.max(10, 78 + valOffset) }, { month: 'W2', value: Math.max(10, 80 + valOffset) }, { month: 'W3', value: Math.max(10, 79 + valOffset) }, { month: 'W4', value: Math.max(10, 82 + valOffset) }
        ]
      },
      alerts: [
        { id: 1, title: `Covenant Breach Alert - ${clientId.toUpperCase()}`, description: 'Vi phạm tỷ lệ thanh khoản hiện hành tại chi nhánh miền Nam.', timeAgo: '12 phút trước', severity: 'high' },
        { id: 2, title: 'Biến động Tỷ giá USD/VND', description: 'Vượt ngưỡng tham chiếu +/- 2% trong phiên giao dịch sáng.', timeAgo: '1 giờ trước', severity: 'high' },
        { id: 3, title: 'Đăng nhập sai - Client Portal', description: `Lịch sử đăng nhập thất bại liên hồi từ khách hàng ${clientId}.`, timeAgo: '3 giờ trước', severity: 'medium' },
        { id: 4, title: 'Đánh giá xếp hạng tín nhiệm', description: 'Cập nhật định kỳ hồ sơ nợ xấu CIC của khách hàng.', timeAgo: '5 giờ trước', severity: 'low' }
      ]
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getPortfolioRiskMetrics = async (req, res) => {
  try {
    const clientId = req.query.clientId || req.params.clientId || 'vinh-thinh';
    
    // 1. Resolve client assets
    let clientAssetIds = [];
    if (clientId === 'vinh-thinh' || clientId === 'VH-992-G') {
      clientAssetIds = ['ASSET-3129-VN'];
    } else if (clientId === 'elysium' || clientId === 'gia-toc-vinh-cuu---elysium-' || clientId === 'gia-toc-vinh-cuu' || clientId === 'elysium-family') {
      clientAssetIds = ['ASSET-8829-VN'];
    } else if (clientId === 'phi-long' || clientId === 'C-PILONG') {
      clientAssetIds = ['ASSET-3129-VN', 'ASSET-8829-VN'];
    } else {
      const matchingAssets = db.assets.filter(a => a.owner?.toLowerCase().includes(clientId.toLowerCase()) || a.ownerTaxId === clientId);
      if (matchingAssets.length > 0) {
        clientAssetIds = matchingAssets.map(a => a.id);
      } else {
        clientAssetIds = ['ASSET-3129-VN', 'ASSET-8829-VN'];
      }
    }

    const clientAssets = db.assets.filter(a => clientAssetIds.includes(a.id));
    
    // 2. Define benchmarks to always have a robust comparison
    const benchmarks = [
      { id: 'BENCHMARK-VNINDEX', name: 'Chỉ số VN-INDEX', type: 'Chỉ số cổ phiếu' },
      { id: 'BENCHMARK-SP500', name: 'Chỉ số S&P 500', type: 'Chỉ số cổ phiếu' },
      { id: 'BENCHMARK-USTBOND', name: 'Trái phiếu US 10Y', type: 'Trái phiếu chính phủ' }
    ];
    
    // Combine client assets with benchmarks
    const analysisAssets = [
      ...clientAssets.map(a => ({ id: a.id, name: a.name, type: a.type || 'Tài sản' })),
      ...benchmarks
    ];
    
    // Static predefined series for benchmarks
    const benchmarkReturns = {
      'BENCHMARK-VNINDEX': [1.2, -0.5, 2.3, 1.8, -1.2, 0.4, 1.5, 2.1, -0.8, 1.1, 0.5, 1.6],
      'BENCHMARK-USTBOND': [0.15, 0.18, 0.12, 0.14, 0.21, 0.19, 0.11, 0.15, 0.22, 0.18, 0.16, 0.20],
      'BENCHMARK-SP500': [0.8, 1.1, -0.4, 1.5, 2.0, 0.5, -0.8, 1.2, 1.4, 0.9, -0.2, 1.3]
    };

    // Helper to get returns series
    const getReturnsSeries = (id) => {
      if (benchmarkReturns[id]) {
        return benchmarkReturns[id];
      }
      
      const asset = db.assets.find(a => a.id === id);
      const assetValue = asset ? asset.value : 1000000000;
      
      // Seeded hashing to create stable mock variations
      let hash = 0;
      for (let i = 0; i < id.length; i++) {
        hash += id.charCodeAt(i);
      }
      const monthlyBaseYield = ((hash % 5) + 3) / 12; // 0.25% - 0.6% monthly base
      
      const returns = [];
      for (let i = 0; i < 12; i++) {
        const year = i < 6 ? 2025 : 2026;
        const monthIndex = i < 6 ? (7 + i) : (1 + i - 6);
        const monthStr = `${year}-${monthIndex.toString().padStart(2, '0')}-01`;
        
        const dbRecord = db.monthlyPnL.find(p => p.assetId === id && p.month === monthStr);
        if (dbRecord) {
          const ret = (dbRecord.profit / assetValue) * 100;
          returns.push(parseFloat(ret.toFixed(4)));
        } else {
          // Generate a smooth simulated return line
          const noise = Math.sin(i * 1.5 + hash) * 0.35 + Math.cos(i * 0.8 + hash) * 0.15;
          const simulatedReturn = monthlyBaseYield + noise;
          returns.push(parseFloat(simulatedReturn.toFixed(4)));
        }
      }
      return returns;
    };

    // Generate returns for all analysis assets
    const returnsMap = {};
    analysisAssets.forEach(a => {
      returnsMap[a.id] = getReturnsSeries(a.id);
    });

    // 3. Calculate volatilities
    const volatilities = analysisAssets.map(a => {
      const vol = calc.calculateVolatility(returnsMap[a.id]);
      return {
        id: a.id,
        name: a.name,
        type: a.type,
        volatility: parseFloat((vol * 100).toFixed(4)) // as percentage
      };
    });

    // 4. Calculate correlation matrix
    const correlationMatrix = [];
    analysisAssets.forEach(a1 => {
      analysisAssets.forEach(a2 => {
        const corr = calc.calculateCorrelation(returnsMap[a1.id], returnsMap[a2.id]);
        correlationMatrix.push({
          x: a1.name,
          y: a2.name,
          value: parseFloat(corr.toFixed(4))
        });
      });
    });

    // 5. Calculate Volatility Over Time (Rolling 3-month volatility)
    const months = [
      '09/2025', '10/2025', '11/2025', '12/2025',
      '01/2026', '02/2026', '03/2026', '04/2026', '05/2026', '06/2026'
    ]; // corresponds to rolling windows from returns index 2 to 11

    const rollingVolSeries = months.map((m, idx) => {
      const entry = { month: m };
      analysisAssets.forEach(a => {
        const rets = returnsMap[a.id];
        const windowRets = rets.slice(idx, idx + 3);
        const rollingVol = calc.calculateVolatility(windowRets);
        entry[a.name] = parseFloat((rollingVol * 100).toFixed(2));
      });
      return entry;
    });

    res.json({
      success: true,
      clientId,
      volatilities,
      correlationMatrix,
      rollingVolSeries,
      analysisAssets
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

