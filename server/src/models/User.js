const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
      minlength: [3, 'Username must be at least 3 characters'],
      maxlength: [30, 'Username cannot exceed 30 characters'],
      match: [/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    profiles: {
      leetcode: { type: String, trim: true, default: '' },
      geeksforgeeks: { type: String, trim: true, default: '' },
      leetcodeSession: { type: String, default: '' }, // LEETCODE_SESSION cookie for full submission access
    },
    settings: {
      darkMode: { type: Boolean, default: true },
      aiAutoGenerate: { type: Boolean, default: true },
      revisionReminders: { type: Boolean, default: false },
    },
    stats: {
      totalRevised: { type: Number, default: 0 },
      revisionStreak: { type: Number, default: 0 },
      lastActive: { type: Date, default: Date.now },
    },
    lastFetched: {
      leetcode: { type: Date, default: null },
      geeksforgeeks: { type: Date, default: null },
    },
  },
  { timestamps: true }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Remove sensitive fields from JSON output
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
