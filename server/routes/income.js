import express from 'express';
import {
  getIncome,
  createIncome,
  updateIncome,
  deleteIncome,
} from '../controllers/incomeController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.route('/').get(getIncome).post(createIncome);
router.route('/:id').put(updateIncome).delete(deleteIncome);

export default router;
