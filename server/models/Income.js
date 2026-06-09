import mongoose from 'mongoose';

const incomeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    crop: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Crop',
      required: true, // Income must be associated with a crop
    },
    quantitySold: {
      type: Number,
      required: true,
      min: 0,
    },
    unit: {
      type: String,
      required: true, // e.g. Bags, Kg, Tons
      trim: true,
    },
    sellingPrice: {
      type: Number, // Selling price per unit or total? Better to store unit price or total. Let's store unit price and calculate total or store both. SellingPrice is typically total revenue or price per unit. Let's make sellingPrice denote total amount received for this sale to make dashboard calculations easier, and add a pricePerUnit field.
      required: true,
      min: 0,
    },
    pricePerUnit: {
      type: Number,
      min: 0,
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
    },
    buyerName: {
      type: String,
      trim: true,
    },
    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const Income = mongoose.model('Income', incomeSchema);
export default Income;
