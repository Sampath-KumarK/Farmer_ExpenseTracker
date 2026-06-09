import express from 'express';
import {
  getWorkers,
  createWorker,
  updateWorker,
  deleteWorker,
  getAttendanceByDate,
  markAttendance,
} from '../controllers/workerController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.route('/').get(getWorkers).post(createWorker);
router.route('/attendance').post(markAttendance);
router.route('/attendance/date').get(getAttendanceByDate);
router.route('/:id').put(updateWorker).delete(deleteWorker);

export default router;
