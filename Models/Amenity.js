const mongoose = require('mongoose');

const amenitySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Amenity name is required'],
      trim: true,
      unique: true
    },
    description: { type: String, trim: true },
    location: { type: String, default: 'Community Center' },
    capacity: { type: Number, default: 20 },
    openingTime: { type: String, default: '08:00 AM' },
    closingTime: { type: String, default: '10:00 PM' },
    bookingDuration: { type: Number, default: 2 }, // hours
    bookingFee: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Amenity', amenitySchema);