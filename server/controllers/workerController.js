import Worker from '../models/Worker.js';
import Attendance from '../models/Attendance.js';

// @desc    Get all workers with work summaries
// @route   GET /api/workers
// @access  Private
export const getWorkers = async (req, res, next) => {
  try {
    const workers = await Worker.find({ user: req.user._id, status: 'Active' });

    // Aggregate attendance counts and calculate wages for each worker
    const workersWithStats = await Promise.all(
      workers.map(async (worker) => {
        const attendance = await Attendance.find({
          user: req.user._id,
          worker: worker._id,
        });

        let workingDays = 0;
        attendance.forEach((att) => {
          if (att.status === 'Present') {
            workingDays += 1;
          } else if (att.status === 'HalfDay') {
            workingDays += 0.5;
          }
        });

        const totalEarned = workingDays * worker.dailyWage;

        return {
          ...worker.toObject(),
          workingDays,
          totalEarned,
        };
      })
    );

    res.json({ success: true, count: workersWithStats.length, data: workersWithStats });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new worker
// @route   POST /api/workers
// @access  Private
export const createWorker = async (req, res, next) => {
  try {
    const { name, phone, dailyWage, workType } = req.body;

    const worker = await Worker.create({
      user: req.user._id,
      name,
      phone,
      dailyWage,
      workType,
    });

    res.status(201).json({ success: true, data: worker });
  } catch (error) {
    next(error);
  }
};

// @desc    Update worker details
// @route   PUT /api/workers/:id
// @access  Private
export const updateWorker = async (req, res, next) => {
  try {
    const worker = await Worker.findOne({ _id: req.params.id, user: req.user._id });

    if (!worker) {
      res.status(404);
      throw new Error('Worker not found');
    }

    const { name, phone, dailyWage, workType, status } = req.body;

    worker.name = name || worker.name;
    worker.phone = phone !== undefined ? phone : worker.phone;
    worker.dailyWage = dailyWage !== undefined ? dailyWage : worker.dailyWage;
    worker.workType = workType || worker.workType;
    worker.status = status || worker.status;

    const updatedWorker = await worker.save();
    res.json({ success: true, data: updatedWorker });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete (or deactivate) worker
// @route   DELETE /api/workers/:id
// @access  Private
export const deleteWorker = async (req, res, next) => {
  try {
    const worker = await Worker.findOne({ _id: req.params.id, user: req.user._id });

    if (!worker) {
      res.status(404);
      throw new Error('Worker not found');
    }

    // Instead of deleting entirely, set status to inactive so historical attendance works
    worker.status = 'Inactive';
    await worker.save();

    res.json({ success: true, message: 'Worker deactivated successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get attendance sheet for a specific date
// @route   GET /api/workers/attendance/date
// @access  Private
export const getAttendanceByDate = async (req, res, next) => {
  try {
    const { date } = req.query;
    if (!date) {
      res.status(400);
      throw new Error('Date parameter is required');
    }

    const searchDate = new Date(date);
    searchDate.setHours(0, 0, 0, 0);

    const nextDate = new Date(searchDate);
    nextDate.setDate(nextDate.getDate() + 1);

    // Find active workers
    const workers = await Worker.find({ user: req.user._id, status: 'Active' });

    // Find attendance marked for this date
    const attendanceRecords = await Attendance.find({
      user: req.user._id,
      date: {
        $gte: searchDate,
        $lt: nextDate,
      },
    });

    const attendanceMap = {};
    attendanceRecords.forEach((record) => {
      attendanceMap[record.worker.toString()] = {
        status: record.status,
        notes: record.notes,
        _id: record._id,
      };
    });

    const sheet = workers.map((worker) => {
      const record = attendanceMap[worker._id.toString()];
      return {
        workerId: worker._id,
        name: worker.name,
        dailyWage: worker.dailyWage,
        workType: worker.workType,
        attendance: record || { status: 'Absent', notes: '' },
      };
    });

    res.json({ success: true, date: searchDate, data: sheet });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark attendance for workers
// @route   POST /api/workers/attendance
// @access  Private
export const markAttendance = async (req, res, next) => {
  try {
    const { date, attendanceList } = req.body; // attendanceList: [{ workerId, status, notes }]
    if (!date || !attendanceList || !Array.isArray(attendanceList)) {
      res.status(400);
      throw new Error('Date and attendanceList array are required');
    }

    const targetDate = new Date(date);
    targetDate.setHours(12, 0, 0, 0); // Normalized to middle of the day

    const savedRecords = [];

    for (const item of attendanceList) {
      const { workerId, status, notes } = item;

      // Upsert attendance
      const record = await Attendance.findOneAndUpdate(
        {
          user: req.user._id,
          worker: workerId,
          date: targetDate,
        },
        {
          status,
          notes: notes || '',
        },
        {
          new: true,
          upsert: true,
        }
      );
      savedRecords.push(record);
    }

    res.json({ success: true, message: 'Attendance marked successfully', count: savedRecords.length });
  } catch (error) {
    next(error);
  }
};
