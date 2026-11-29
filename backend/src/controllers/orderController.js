const Meal = require('../models/Meal');
const Order = require('../models/Order');
const { asyncHandler, ApiError, ok, todayStr } = require('../utils/helpers');

const populateOrder = (q) => q.populate('cook', 'name kitchenName phone area').populate('customer', 'name phone');

const newOrderNumber = () =>
  'GS-' + Date.now().toString(36).toUpperCase() + Math.floor(Math.random() * 90 + 10);

// Puts reserved portions back on the menu (used when an order is cancelled / rejected)
exports.restoreStock = async (order) => {
  await Promise.all(
    order.items.map((i) => Meal.updateOne({ _id: i.meal }, { $inc: { quantityAvailable: i.quantity } }))
  );
};

// POST /api/orders  (customer)
exports.createOrder = asyncHandler(async (req, res) => {
  const { items, fulfilmentType = 'pickup', deliveryAddress, note } = req.body;

  if (!Array.isArray(items) || items.length === 0) throw new ApiError(400, 'Order must contain at least one item');
  if (!['pickup', 'delivery'].includes(fulfilmentType)) throw new ApiError(400, "fulfilmentType must be 'pickup' or 'delivery'");
  if (fulfilmentType === 'delivery' && !(deliveryAddress || req.user.address)) {
    throw new ApiError(400, 'Delivery address is required for delivery orders');
  }

  const reserved = []; // { meal, quantity } successfully decremented - used for rollback
  const lines = [];
  let cookId = null;

  try {
    for (const item of items) {
      const qty = Number(item.quantity);
      if (!item.mealId) throw new ApiError(400, 'Each item needs a mealId');
      if (!Number.isInteger(qty) || qty < 1) throw new ApiError(400, 'Quantity must be a whole number >= 1');

      // Atomic check-and-decrement so two customers can never oversell the last portion
      const meal = await Meal.findOneAndUpdate(
        {
          _id: item.mealId,
          isActive: true,
          menuDate: todayStr(),
          quantityAvailable: { $gte: qty },
        },
        { $inc: { quantityAvailable: -qty } },
        { new: true }
      );
      if (!meal) throw new ApiError(409, 'A meal is sold out, unavailable, or has fewer portions than requested');
      reserved.push({ meal: meal._id, quantity: qty });

      if (cookId && String(meal.cook) !== cookId) {
        throw new ApiError(400, 'All items in one order must be from the same home cook');
      }
      cookId = String(meal.cook);
      lines.push({ meal: meal._id, name: meal.name, price: meal.price, quantity: qty });
    }

    const totalAmount = lines.reduce((s, l) => s + l.price * l.quantity, 0);
    const rate = Number(process.env.COMMISSION_RATE || 0.1);

    const order = await Order.create({
      orderNumber: newOrderNumber(),
      customer: req.user._id,
      cook: cookId,
      items: lines,
      totalAmount,
      commission: Math.round(totalAmount * rate),
      fulfilmentType,
      deliveryAddress: fulfilmentType === 'delivery' ? deliveryAddress || req.user.address : undefined,
      note,
    });
    ok(res, order, 'Order placed successfully', 201);
  } catch (err) {
    await exports.restoreStock({ items: reserved });
    throw err;
  }
});

// GET /api/orders/my-orders  (customer)
exports.myOrders = asyncHandler(async (req, res) => {
  const orders = await populateOrder(Order.find({ customer: req.user._id }).sort({ createdAt: -1 }));
  ok(res, orders);
});

// GET /api/orders/:id  (customer who placed it, the cook who received it, or admin)
exports.getOrder = asyncHandler(async (req, res) => {
  const order = await populateOrder(Order.findById(req.params.id));
  if (!order) throw new ApiError(404, 'Order not found');
  const uid = String(req.user._id);
  const allowed =
    req.user.role === 'admin' || String(order.customer._id) === uid || String(order.cook._id) === uid;
  if (!allowed) throw new ApiError(403, 'You cannot view this order');
  ok(res, order);
});

// PATCH /api/orders/:id/cancel  (customer, only while pending)
exports.cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, customer: req.user._id });
  if (!order) throw new ApiError(404, 'Order not found');
  if (order.status !== 'pending') throw new ApiError(400, 'Only pending orders can be cancelled');

  order.status = 'cancelled';
  await order.save();
  await exports.restoreStock(order);
  ok(res, order, 'Order cancelled');
});
