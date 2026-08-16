const mongoose = require('mongoose');

const maintenanceBillSchema = new mongoose.Schema(
  {
    flat: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Flat',
      required: [true, 'Flat reference is required']
    },
    billNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    billingMonth: {
      type: String, // Format: 'YYYY-MM' e.g. '2026-08'
      required: [true, 'Billing month is required']
    },
    waterCharges: { type: Number, default: 0 },
    securityCharges: { type: Number, default: 0 },
    repairCharges: { type: Number, default: 0 },
    otherCharges: { type: Number, default: 0 },
    subtotal: { type: Number, required: true },
    penalty: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    dueDate: { type: Date, required: true },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Paid', 'Overdue', 'Partial'],
      default: 'Pending'
    },
    generatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  { timestamps: true }
);

maintenanceBillSchema.index({ flat: 1, billingMonth: 1 });

module.exports = mongoose.model('MaintenanceBill', maintenanceBillSchema);