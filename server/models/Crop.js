import mongoose from 'mongoose';

const cropSchema = new mongoose.Schema(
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
    type: {
      type: String,
      required: true, // e.g. Paddy, Sugar Cane, Banana, Groundnut, etc.
      trim: true,
    },
    area: {
      type: Number,
      required: true,
    },
    unit: {
      type: String,
      enum: ['Acre', 'Hectare'],
      default: 'Acre',
      required: true,
    },
    plantingDate: {
      type: Date,
      required: true,
    },
    harvestDate: {
      type: Date,
    },
    expectedYield: {
      type: Number, // In Kilograms, Tons, Bags, etc.
    },
    status: {
      type: String,
      enum: ['Active', 'Harvested', 'Planned', 'Abandoned'],
      default: 'Active',
    },
  },
  {
    timestamps: true,
  }
);

const Crop = mongoose.model('Crop', cropSchema);
export default Crop;
