const User = require('../models/User');
const { generateToken } = require('../middleware/auth');
const { sendSuccess, sendError } = require('../utils/apiResponse');

/**
 * POST /api/auth/signup
 */
const signup = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return sendError(
        res,
        409,
        existingUser.email === email ? 'Email already in use' : 'Username already taken'
      );
    }

    const user = await User.create({ username, email, password });
    const token = generateToken(user._id);

    return sendSuccess(res, 201, { user, token }, 'Account created successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/login
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return sendError(res, 401, 'Invalid email or password');
    }

    // Update last active
    user.stats.lastActive = new Date();
    await user.save({ validateBeforeSave: false });

    const token = generateToken(user._id);
    const userObj = user.toJSON();

    return sendSuccess(res, 200, { user: userObj, token }, 'Login successful');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/auth/me
 */
const getMe = async (req, res, next) => {
  try {
    return sendSuccess(res, 200, { user: req.user });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/auth/profile
 */
const updateProfile = async (req, res, next) => {
  try {
    const { leetcode, geeksforgeeks, leetcodeSession } = req.body.profiles || {};
    const { darkMode, aiAutoGenerate } = req.body.settings || {};

    const updates = {};
    if (leetcode !== undefined) updates['profiles.leetcode'] = leetcode.trim();
    if (geeksforgeeks !== undefined) updates['profiles.geeksforgeeks'] = geeksforgeeks.trim();
    if (leetcodeSession !== undefined) updates['profiles.leetcodeSession'] = leetcodeSession.trim();
    if (darkMode !== undefined) updates['settings.darkMode'] = darkMode;
    if (aiAutoGenerate !== undefined) updates['settings.aiAutoGenerate'] = aiAutoGenerate;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    return sendSuccess(res, 200, { user }, 'Profile updated successfully');
  } catch (error) {
    next(error);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.comparePassword(currentPassword))) {
      return sendError(res, 401, 'Invalid current password');
    }
    user.password = newPassword;
    await user.save();
    return sendSuccess(res, 200, null, 'Password changed successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = { signup, login, getMe, updateProfile, changePassword };
