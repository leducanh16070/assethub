import express from 'express';
import * as controller from '../controllers/riskController.js';

const router = express.Router({ mergeParams: true });

router.post('/calculate-var', controller.calculateVaR);
router.post('/calculate-dscr', controller.calculateDSCRHandler);
router.post('/calculate-ltv', controller.calculateLTVHandler);
router.get('/exposure-matrix', controller.getExposureMatrix);
router.post('/stress-test', controller.runStressTest);
router.get('/dashboard', controller.getRiskDashboard);
router.get('/portfolio/risk-metrics', controller.getPortfolioRiskMetrics);

export default router;
