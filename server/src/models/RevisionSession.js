const mongoose = require('mongoose');

const revisionSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    problemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Problem',
      required: true,
    },
    scheduledDate: {
      type: Date,
      required: true,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    intervalDays: {
      type: Number,
      enum: [1, 7, 30],
      default: 1,
    },
    isCompleted: {
      type: Boolean,
      default: false,
    },
    confidence: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },
  },
  { timestamps: true }
);

revisionSessionSchema.index({ userId: 1, scheduledDate: 1 });
revisionSessionSchema.index({ userId: 1, isCompleted: 1 });

module.exports = mongoose.model('RevisionSession', revisionSessionSchema);
