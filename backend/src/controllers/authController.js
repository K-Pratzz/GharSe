const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { asyncHandler, ApiError, ok } = require('../utils/helpers');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

// POST /api/auth/register  (public) - customers and home cooks only; admins are seeded
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, role = 'customer', phone, address, area, kitchenName, bio } = req.body;

  if (!name || !email || !password) throw new ApiError(400, 'Name, email and password are required');
  if (password.length < 6) throw new ApiError(400, 'Password must be at least 6 characters');
  if (!['customer', 'cook'].includes(role)) throw new ApiError(400, "Role must be 'customer' or 'cook'");
  if (role === 'cook' && !kitchenName) throw new ApiError(400, 'Kitchen name is required for home cooks');

  const user = await User.create({
    name, email, password, role, phone, address, area,
    ...(role === 'cook' ? { kitchenName, bio, isVerified: false } : {}),
  });

  const message =
    role === 'cook'
      ? 'Registered. Your kitchen will appear once an admin verifies it.'
      : 'Registered successfully';
  ok(res, { token: signToken(user._id), user }, message, 201);
});

// POST /api/auth/login  (public)
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new ApiError(400, 'Email and password are required');

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password))) throw new ApiError(401, 'Invalid email or password');
  if (!user.isActive) throw new ApiError(403, 'This account has been deactivated');

  ok(res, { token: signToken(user._id), user }, 'Login successful');
});

// GET /api/auth/me  (any logged-in user)
exports.getMe = asyncHandler(async (req, res) => ok(res, req.user));

// PUT /api/auth/me  (any logged-in user)
exports.updateMe = asyncHandler(async (req, res) => {
  const allowed = ['name', 'phone', 'address', 'area'];
  if (req.user.role === 'cook') allowed.push('kitchenName', 'bio');
  allowed.forEach((f) => {
    if (req.body[f] !== undefined) req.user[f] = req.body[f];
  });
  if (req.body.password) {
    if (req.body.password.length < 6) throw new ApiError(400, 'Password must be at least 6 characters');
    const withPw = await User.findById(req.user._id).select('+password');
    withPw.password = req.body.password;
    allowed.forEach((f) => { if (req.body[f] !== undefined) withPw[f] = req.body[f]; });
    await withPw.save();
    return ok(res, withPw, 'Profile updated');
  }
  await req.user.save();
  ok(res, req.user, 'Profile updated');
});
