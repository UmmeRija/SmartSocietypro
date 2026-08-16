const mongoose = require('mongoose');

const gateLogSchema = new mongoose.Schema(
  {
    visitor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Visitor',
      required: true
    },
    flat: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Flat',
      required: true
    },
    guard: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    gateNumber: {
      type: String,
      default: 'Gate 1'
    },
    entryTime: {
      type: Date,
      default: Date.now
    },
    exitTime: {
      type: Date,
      default: null
    },
    vehicleNumber: {
      type: String,
      trim: true,
      uppercase: true,
      default: ''
    },
    verificationMethod: {
      type: String,
      enum: ['QR', 'Gate Code', 'Manual'],
      default: 'QR'
    },
    status: {
      type: String,
      enum: ['Inside', 'Exited'],
      default: 'Inside'
    },
    photo: {
      type: String,
      default: ''
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('GateLog', gateLogSchema);