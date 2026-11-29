const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { asyncHandler, ApiError } = require('../utils/helpers');

// Verifies the Bearer token and attaches the user to req.user
const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) throw new ApiError(401, 'Not authenticated. Please log in.');

  const decoded = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET);
  const user = await User.findById(decoded.id);
  if (!user) throw new ApiError(401, 'User no longer exists');
  if (!user.isActive) throw new ApiError(403, 'This account has been deactivated');

  req.user = user;
  next();
});

// Restricts a route to one or more roles
const authorize =
  (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new ApiError(403, `Role '${req.user.role}' is not allowed to access this resource`));
    }
    next();
  };

// Cooks can manage meals only after admin verification
const requireVerifiedCook = (req, res, next) => {
  if (!req.user.isVerified) {
    return next(new ApiError(403, 'Your kitchen is awaiting admin verification'));
  }
  next();
};

module.exports = { protect, authorize, requireVerifiedCook };
