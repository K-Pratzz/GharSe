const Meal = require('../models/Meal');
const Order = require('../models/Order');
const { restoreStock } = require('./orderController');
const { asyncHandler, ApiError, ok, todayStr } = require('../utils/helpers');

// GET /api/cook/meals  (cook) - own meals, optional ?date=
exports.myMeals = asyncHandler(async (req, res) => {
  const filter = { cook: req.user._id };
  if (req.query.date) filter.menuDate = req.query.date;
  ok(res, await Meal.find(filter).sort({ menuDate: -1, createdAt: -1 }));
});

// POST /api/cook/meals  (verified cook) - publish a dish with limited portions
exports.createMeal = asyncHandler(async (req, res) => {
  const { name, description, price, isVeg, quantity, menuDate } = req.body;
  const qty = Number(quantity);
  if (!Number.isInteger(qty) || qty < 1) throw new ApiError(400, 'Quantity must be a whole number >= 1');

  const meal = await Meal.create({
    cook: req.user._id,
    name, description, price: Number(price), isVeg,
    quantityAvailable: qty,
    quantityPublished: qty,
    menuDate: menuDate || todayStr(),
  });
  ok(res, meal, 'Meal published', 201);
});

// PUT /api/cook/meals/:id  (verified cook, own meals)
exports.updateMeal = asyncHandler(async (req, res) => {
  const meal = await Meal.findOne({ _id: req.params.id, cook: req.user._id });
  if (!meal) throw new ApiError(404, 'Meal not found');

  ['name', 'description', 'price', 'isVeg', 'isActive'].forEach((f) => {
    if (req.body[f] !== undefined) meal[f] = req.body[f];
  });
  if (req.body.quantity !== undefined) {
    const qty = Number(req.body.quantity);
    if (!Number.isInteger(qty) || qty < 0) throw new ApiError(400, 'Quantity must be a whole number >= 0');
    meal.quantityAvailable = qty;
    meal.quantityPublished = Math.max(meal.quantityPublished, qty);
  }
  await meal.save();
  ok(res, meal, 'Meal updated');
});

// DELETE /api/cook/meals/:id  (verified cook, own meals)
exports.deleteMeal = asyncHandler(async (req, res) => {
  const meal = await Meal.findOneAndDelete({ _id: req.params.id, cook: req.user._id });
  if (!meal) throw new ApiError(404, 'Meal not found');
  ok(res, null, 'Meal deleted');
});

// GET /api/cook/orders  (cook) - optional ?status=
exports.myOrders = asyncHandler(async (req, res) => {
  const filter = { cook: req.user._id };
  if (req.query.status) filter.status = req.query.status;
  const orders = await Order.find(filter).populate('customer', 'name phone address').sort({ createdAt: -1 });
  ok(res, orders);
});

const TRANSITIONS = {
  pending: ['accepted', 'rejected'],
  accepted: ['ready'],
  ready: ['completed'],
};

// PATCH /api/cook/orders/:id/status  (cook, own orders)
exports.updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const order = await Order.findOne({ _id: req.params.id, cook: req.user._id });
  if (!order) throw new ApiError(404, 'Order not found');

  const next = TRANSITIONS[order.status] || [];
  if (!next.includes(status)) {
    throw new ApiError(400, `Cannot move order from '${order.status}' to '${status}'. Allowed: ${next.join(', ') || 'none'}`);
  }
  order.status = status;
  await order.save();
  if (status === 'rejected') await restoreStock(order);
  ok(res, order, `Order ${status}`);
});

// GET /api/cook/stats  (cook)
exports.stats = asyncHandler(async (req, res) => {
  const orders = await Order.find({ cook: req.user._id });
  const completed = orders.filter((o) => o.status === 'completed');
  const gross = completed.reduce((s, o) => s + o.totalAmount, 0);
  const commission = completed.reduce((s, o) => s + o.commission, 0);
  ok(res, {
    totalOrders: orders.length,
    pendingOrders: orders.filter((o) => o.status === 'pending').length,
    completedOrders: completed.length,
    grossSales: gross,
    commissionPaid: commission,
    netEarnings: gross - commission,
  });
});
