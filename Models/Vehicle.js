const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Vehicle owner (User) reference is required']
    },
    flat: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Flat',
      required: [true, 'Flat reference is required']
    },
    vehicleNumber: {
      type: String,
      required: [true, 'Vehicle registration number is required'],
      unique: true,
      trim: true,
      uppercase: true // e.g., 'ABC-1234' ya 'KHI-8901'
    },
    vehicleType: {
      type: String,
      required: [true, 'Vehicle type is required'],
      enum: {
        values: ['Car', 'Motorcycle', 'SUV', 'Van', 'Other'],
        message: '{VALUE} is not a valid vehicle type'
      },
      default: 'Car'
    },
    brand: {
      type: String,
      trim: true, // e.g., 'Honda', 'Toyota', 'Suzuki'
      default: ''
    },
    model: {
      type: String,
      trim: true, // e.g., 'Civic', 'Corolla', 'CD70'
      default: ''
    },
    color: {
      type: String,
      trim: true, // e.g., 'White', 'Black', 'Red'
      default: ''
    },
    rfidTag: {
      type: String,
      trim: true,
      default: null // Guard gate auto-scan / barrier system capability ke liye
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

// Indexing for faster search by vehicle number at guard gate
vehicleSchema.index({ vehicleNumber: 1 });

const Vehicle = mongoose.model('Vehicle', vehicleSchema);

module.exports = Vehicle;