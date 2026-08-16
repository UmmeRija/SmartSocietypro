const mongoose = require('mongoose');

const optionSchema = new mongoose.Schema({
  optionText: { type: String, required: true }
});

const pollSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Poll question is required'],
      trim: true
    },
    description: { type: String, trim: true },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    options: [optionSchema],
    startDate: { type: Date, default: Date.now },
    endDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ['Active', 'Closed'],
      default: 'Active'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Poll', pollSchema);