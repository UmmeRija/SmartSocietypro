const mongoose = require('mongoose');

const flatSchema = new mongoose.Schema(
  {
    blockName: {
      type: String,
      required: [true, 'Block name is required'],
      trim: true,
      uppercase: true // e.g., 'A', 'B', 'TOWER-1'
    },
    flatNumber: {
      type: String,
      required: [true, 'Flat/Unit number is required'],
      trim: true // e.g., '101', 'B-402'
    },
    floor: {
      type: Number,
      required: [true, 'Floor number is required'],
      min: [0, 'Floor number cannot be negative'] // 0 for Ground Floor
    },
    occupancyType: {
      type: String,
      enum: {
        values: ['Owner-Occupied', 'Rented', 'Vacant'],
        message: '{VALUE} is not a valid occupancy type'
      },
      default: 'Vacant'
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    residents: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ],
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

// Compound Index: Aik block ke andar duplicate flat number na bane
flatSchema.index({ blockName: 1, flatNumber: 1 }, { unique: true });

const Flat = mongoose.model('Flat', flatSchema);

module.exports = Flat;