import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Asset } from '../asset/asset.entity';
import { SimulateStressDto, MacroScenario } from './risk.dto';

@Injectable()
export class RiskService {
  private readonly logger = new Logger(RiskService.name);

  constructor(
    @InjectRepository(Asset)
    private readonly assetRepository: Repository<Asset>,
  ) {}

  /**
   * Fetch current aggregate risk summaries
   */
  async getRiskSummary(): Promise<any> {
    const assets = await this.assetRepository.find({ where: { deletedAt: null } });
    
    let totalValue = 0;
    let totalDebt = 0;
    let totalNoi = 0;
    let weightedLtvSum = 0;

    assets.forEach(a => {
      totalValue += a.value;
      totalDebt += a.loanBalance;
      totalNoi += a.noi;
      weightedLtvSum += (a.loanBalance / (a.collateralValue || 1)) * a.value;
    });

    const averageLtv = totalValue > 0 ? (totalDebt / totalValue) * 100 : 0;
    const averageDscr = totalDebt > 0 ? totalNoi / (totalDebt * 0.08) : 2.5; // assumes standard 8% debt service interest rate

    // Value at Risk (VaR) calculation: 95% confidence level standard offset
    const var95 = totalValue * 0.085; // Assumes 8.5% maximum historical portfolio drawdown

    return {
      portfolioValue: totalValue,
      totalDebt,
      portfolioLtv: parseFloat(averageLtv.toFixed(2)),
      portfolioDscr: parseFloat(averageDscr.toFixed(2)),
      valueAtRiskMln: parseFloat((var95 / 1000000).toFixed(2)), // in millions
      varConfidence: '95%',
      riskStatus: averageLtv > 65 || averageDscr < 1.2 ? 'HIGH_RISK' : 'SAFE'
    };
  }

  /**
   * Compiles Sector and Project Cross-Exposure Matrix
   */
  async getExposureMatrix(): Promise<any> {
    const assets = await this.assetRepository.find({ where: { deletedAt: null } });
    
    const sectorExposure: Record<string, number> = {};
    const projectExposure: Record<string, number> = {};

    assets.forEach(a => {
      // 1. Sector groupings
      const sector = a.type || 'Khác';
      sectorExposure[sector] = (sectorExposure[sector] || 0) + a.value;

      // 2. Project groupings
      const pid = a.projectId || 'unassigned';
      projectExposure[pid] = (projectExposure[pid] || 0) + a.value;
    });

    return {
      sectors: Object.entries(sectorExposure).map(([name, val]) => ({ name, value: val })),
      projects: Object.entries(projectExposure).map(([id, val]) => ({ projectId: id, exposure: val })),
      concentrationRisk: Object.values(sectorExposure).some(v => v > 1000000000) ? 'CONCENTRATED' : 'DIVERSIFIED'
    };
  }

  /**
   * Stress testing simulation engine applying custom shock coefficients
   */
  async simulateStress(dto: SimulateStressDto): Promise<any> {
    const assets = await this.assetRepository.find({ where: { deletedAt: null } });

    // Shock multipliers
    const assetMarkdown = (dto.assetMarkdownPercentage || 0) / 100;
    const incomeDrop = (dto.incomeDropPercentage || 0) / 100;
    const ratePremium = (dto.interestRatePremiumBasisPoints || 0) / 10000; // bps to real float (e.g., 100bps = 1%)

    let macroTitle = 'Custom Simulation Scenario';
    if (dto.macroScenario) {
      macroTitle = `Kịch bản Khủng khoảng Vĩ mô: ${dto.macroScenario}`;
    }

    const baseline = {
      ltv: 0,
      dscr: 0,
      value: 0,
      debt: 0
    };

    const simulated = {
      ltv: 0,
      dscr: 0,
      value: 0,
      debt: 0,
      defaultProbability: 'LOW'
    };

    let baseLtvWeight = 0;
    let stressLtvWeight = 0;
    let baseDscrWeight = 0;
    let stressDscrWeight = 0;

    assets.forEach(a => {
      // 1. Value calculations
      baseline.value += a.value;
      baseline.debt += a.loanBalance;

      const stressedVal = a.value * (1 - assetMarkdown);
      const stressedCol = a.collateralValue * (1 - assetMarkdown);
      const stressedDebt = a.loanBalance; // debt does not shrink on markdown

      simulated.value += stressedVal;
      simulated.debt += stressedDebt;

      // LTV formula LTV = Debt / Collateral
      const bLtv = (a.loanBalance / (a.collateralValue || 1)) * 100;
      const sLtv = (stressedDebt / (stressedCol || 1)) * 100;

      baseLtvWeight += bLtv * a.value;
      stressLtvWeight += sLtv * stressedVal;

      // DSCR = NOI / DebtService (Assuming base rate is 8% debt service, stress rate is 8% + premium)
      const baseDebtService = a.loanBalance * 0.08;
      const stressDebtService = a.loanBalance * (0.08 + ratePremium);

      const bDscr = baseDebtService > 0 ? a.noi / baseDebtService : 3;
      const sDscr = stressDebtService > 0 ? (a.noi * (1 - incomeDrop)) / stressDebtService : 3;

      baseDscrWeight += bDscr * a.value;
      stressDscrWeight += sDscr * stressedVal;
    });

    baseline.ltv = baseline.value > 0 ? baseLtvWeight / baseline.value : 0;
    simulated.ltv = simulated.value > 0 ? stressLtvWeight / simulated.value : 0;

    baseline.dscr = baseline.value > 0 ? baseDscrWeight / baseline.value : 3;
    simulated.dscr = simulated.value > 0 ? stressDscrWeight / simulated.value : 3;

    // Evaluate loan probability default factors
    if (simulated.ltv > 85 || simulated.dscr < 1.05) {
      simulated.defaultProbability = 'VERY_HIGH';
    } else if (simulated.ltv > 75 || simulated.dscr < 1.25) {
      simulated.defaultProbability = 'HIGH';
    } else if (simulated.ltv > 60 || simulated.dscr < 1.5) {
      simulated.defaultProbability = 'MEDIUM_MOCK';
    }

    return {
      scenarioProposed: macroTitle,
      parametersApplied: {
        assetMarkdownPercent: `${assetMarkdown * 100}%`,
        incomeDropPercent: `${incomeDrop * 100}%`,
        interestRatePremiumPercent: `${ratePremium * 100}%`
      },
      results: {
        baseline: {
          totalPortfolioValue: baseline.value,
          totalPortfolioDebt: baseline.debt,
          averageLtvPercent: parseFloat(baseline.ltv.toFixed(2)),
          averageDscrRatio: parseFloat(baseline.dscr.toFixed(2))
        },
        stressed: {
          totalPortfolioValue: simulated.value,
          totalPortfolioDebt: simulated.debt,
          averageLtvPercent: parseFloat(simulated.ltv.toFixed(2)),
          averageDscrRatio: parseFloat(simulated.dscr.toFixed(2)),
          defaultProbability: simulated.defaultProbability
        }
      },
      mitigationsRecommended: simulated.ltv > 75 
        ? '⚠️ BÁO ĐỘNG ĐỎ: Yêu cầu bổ sung tài sản thế chấp khẩn cấp, cắt giảm nợ gốc để đưa kiểm soát LTV < 65%.'
        : 'Hồ sơ an toàn. Đề xuất quan sát và tái cấp tài chính bình thường.'
    };
  }
}
