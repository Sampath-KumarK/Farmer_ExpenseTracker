import express from 'express';
import {
  getFertilizers,
  createFertilizer,
  updateFertilizer,
  deleteFertilizer,
} from '../controllers/fertilizerController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.route('/').get(getFertilizers).post(createFertilizer);
router.route('/:id').put(updateFertilizer).delete(deleteFertilizer);

export default router;
