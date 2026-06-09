const mongoose = require('mongoose');

const aiNotesSchema = new mongoose.Schema(
  {
    pattern: { type: String, default: '' },
    approach: { type: String, default: '' },
    keyInsight: { type: String, default: '' },
    timeComplexity: { type: String, default: '' },
    spaceComplexity: { type: String, default: '' },
    commonMistake: { type: String, default: '' },
    generatedAt: { type: Date, default: null },
    model: { type: String, default: '' },
  },
  { _id: false }
);

const revisionMetaSchema = new mongoose.Schema(
  {
    isBookmarked: { type: Boolean, default: false },
    isRevised: { type: Boolean, default: false },
    revisedCount: { type: Number, default: 0 },
    lastRevisedAt: { type: Date, default: null },
    nextRevisionDate: { type: Date, default: null },
    revisionInterval: { type: Number, default: 1 }, // days
  },
  { _id: false }
);

const problemSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    titleSlug: {
      type: String,
      trim: true,
      default: '',
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard', 'School', 'Basic'],
      required: true,
    },
    tags: {
      type: [String],
      default: [],
    },
    platform: {
      type: String,
      enum: ['leetcode', 'geeksforgeeks'],
      required: true,
    },
    url: {
      type: String,
      required: true,
    },
    problemId: {
      type: String, // platform-specific ID or slug
      default: '',
    },
    aiNotes: {
      type: aiNotesSchema,
      default: () => ({}),
    },
    aiStatus: {
      type: String,
      enum: ['pending', 'generating', 'done', 'failed'],
      default: 'pending',
    },
    revisionMeta: {
      type: revisionMetaSchema,
      default: () => ({}),
    },
    solvedAt: {
      type: Date,
      default: null,
    },
    fetchedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Compound index to prevent duplicates per user per platform
problemSchema.index({ userId: 1, platform: 1, titleSlug: 1 }, { unique: true });
problemSchema.index({ userId: 1, 'revisionMeta.isBookmarked': 1 });
problemSchema.index({ userId: 1, 'revisionMeta.nextRevisionDate': 1 });
problemSchema.index({ userId: 1, tags: 1 });
problemSchema.index({ userId: 1, difficulty: 1 });

module.exports = mongoose.model('Problem', problemSchema);
