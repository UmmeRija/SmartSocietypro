const mongoose = require('mongoose');

const amenityBookingSchema = new mongoose.Schema(
  {
    amenity: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Amenity',
      required: true
    },
    resident: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    flat: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Flat',
      required: true
    },
    bookingDate: { type: Date, required: true },
    startTime: { type: String, required: true }, // e.g. "14:00"
    endTime: { type: String, required: true },   // e.g. "16:00"
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected', 'Cancelled', 'Completed'],
      default: 'Approved'
    },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Paid', 'Waived'],
      default: 'Paid'
    },
    purpose: { type: String, trim: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('AmenityBooking', amenityBookingSchema);