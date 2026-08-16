const mongoose = require('mongoose');

const emergencyAlertSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Emergency title is required'],
      trim: true
    },
    message: { type: String, required: true },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    alertType: {
      type: String,
      enum: ['Fire', 'Security', 'Medical', 'Natural Disaster', 'General Emergency'],
      default: 'Security'
    },
    priority: {
      type: String,
      enum: ['High', 'Critical'],
      default: 'Critical'
    },
    isActive: { type: Boolean, default: true },
    expiresAt: { type: Date, default: null }
  },
  { timestamps: true }
);

module.exports = mongoose.model('EmergencyAlert', emergencyAlertSchema);