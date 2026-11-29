const User = require('../models/User');
const Meal = require('../models/Meal');
const Order = require('../models/Order');
const { asyncHandler, ApiError, ok } = require('../utils/helpers');

// GET /api/admin/stats  (admin)
exports.stats = asyncHandler(async (req, res) => {
  const [customers, cooks, pendingCooks, meals, orders] = await Promise.all([
    User.countDocuments({ role: 'customer' }),
    User.countDocuments({ role: 'cook', isVerified: true }),
    User.countDocuments({ role: 'cook', isVerified: false }),
    Meal.countDocuments(),
    Order.find(),
  ]);
  const completed = orders.filter((o) => o.status === 'completed');
  ok(res, {
    customers,
    verifiedCooks: cooks,
    pendingCooks,
    meals,
    totalOrders: orders.length,
    completedOrders: completed.length,
    gmv: completed.reduce((s, o) => s + o.totalAmount, 0),
    commissionEarned: completed.reduce((s, o) => s + o.commission, 0),
  });
});

// GET /api/admin/users  (admin) - optional ?role=
exports.listUsers = asyncHandler(async (req, res) => {
  const filter = req.query.role ? { role: req.query.role } : {};
  ok(res, await User.find(filter).sort({ createdAt: -1 }));
});

// GET /api/admin/cooks/pending  (admin)
exports.pendingCooks = asyncHandler(async (req, res) => {
  ok(res, await User.find({ role: 'cook', isVerified: false }).sort({ createdAt: 1 }));
});

// PATCH /api/admin/cooks/:id/verify  (admin) body: { verified: true|false }
exports.verifyCook = asyncHandler(async (req, res) => {
  const cook = await User.findOne({ _id: req.params.id, role: 'cook' });
  if (!cook) throw new ApiError(404, 'Cook not found');
  cook.isVerified = req.body.verified !== false;
  await cook.save();
  ok(res, cook, cook.isVerified ? 'Cook verified' : 'Cook verification revoked');
});

// PATCH /api/admin/users/:id/status  (admin) body: { isActive: true|false }
exports.setUserStatus = asyncHandler(async (req, res) => {
  if (typeof req.body.isActive !== 'boolean') throw new ApiError(400, 'isActive (boolean) is required');
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  if (user.role === 'admin') throw new ApiError(400, 'Admin accounts cannot be deactivated');
  user.isActive = req.body.isActive;
  await user.save();
  ok(res, user, user.isActive ? 'User activated' : 'User deactivated');
});

// GET /api/admin/orders  (admin) - optional ?status=
exports.listOrders = asyncHandler(async (req, res) => {
  const filter = req.query.status ? { status: req.query.status } : {};
  const orders = await Order.find(filter)
    .populate('customer', 'name email')
    .populate('cook', 'name kitchenName')
    .sort({ createdAt: -1 });
  ok(res, orders);
});

// GET /api/admin/meals  (admin)
exports.listMeals = asyncHandler(async (req, res) => {
  ok(res, await Meal.find().populate('cook', 'name kitchenName').sort({ createdAt: -1 }));
});

// DELETE /api/admin/meals/:id  (admin) - remove an inappropriate listing
exports.deleteMeal = asyncHandler(async (req, res) => {
  const meal = await Meal.findByIdAndDelete(req.params.id);
  if (!meal) throw new ApiError(404, 'Meal not found');
  ok(res, null, 'Meal removed');
});
