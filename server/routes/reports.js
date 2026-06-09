import express from 'express';
import {
  getReportData,
  getProfitLossSummary,
  getAnalyticsCharts,
} from '../controllers/reportController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/profit-loss/summary', getProfitLossSummary);
router.get('/analytics/charts', getAnalyticsCharts);
router.get('/:type', getReportData);

export default router;
