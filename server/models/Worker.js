import mongoose from 'mongoose';

const workerSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    dailyWage: {
      type: Number,
      required: true,
      min: 0,
    },
    workType: {
      type: String,
      required: true, // e.g. Sowing, Harvesting, Weeding, Spraying, Plouging
      trim: true,
    },
    status: {
      type: String,
      enum: ['Active', 'Inactive'],
      default: 'Active',
    },
  },
  {
    timestamps: true,
  }
);

const Worker = mongoose.model('Worker', workerSchema);
export default Worker;
