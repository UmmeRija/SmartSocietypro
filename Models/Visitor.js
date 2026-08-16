const mongoose = require('mongoose');

const visitorSchema = new mongoose.Schema(
  {
    flat: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Flat',
      required: [true, 'Flat reference is required']
    },
    visitorName: {
      type: String,
      required: [true, 'Visitor name is required'],
      trim: true
    },
    phone: {
      type: String,
      required: [true, 'Visitor phone number is required'],
      trim: true
    },
    visitorType: {
      type: String,
      enum: ['Guest', 'Delivery', 'Cab', 'Vendor', 'Other'],
      default: 'Guest'
    },
    vehicleNumber: {
      type: String,
      trim: true,
      uppercase: true,
      default: ''
    },
    gatePassCode: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    photo: {
    type: String,
    default: ""
},
    qrCode: {
      type: String, // Data URL ya Image URL string
      default: ''
    },
    validFrom: {
      type: Date,
      default: Date.now
    },
    validUntil: {
      type: Date,
      required: true
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Entered', 'Exited', 'Cancelled', 'Expired'],
      default: 'Approved'
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  { timestamps: true }
);

visitorSchema.index({ gatePassCode: 1 });

module.exports = mongoose.model('Visitor', visitorSchema);