const User = require('../models/User');
const Meal = require('../models/Meal');
const { asyncHandler, ApiError, ok, todayStr } = require('../utils/helpers');
const { rollOverRecurringMeals } = require('../utils/rollover');

const cookFields = 'name kitchenName bio area';

// GET /api/meals  (public) - today's menu from verified, active cooks
// query: date, q, isVeg, cook, area, maxPrice
exports.listMeals = asyncHandler(async (req, res) => {
  const { date = todayStr(), q, isVeg, cook, area, maxPrice } = req.query;
  await rollOverRecurringMeals();

  const cookFilter = { role: 'cook', isVerified: true, isActive: true };
  if (area) cookFilter.area = new RegExp(`^${area.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
  const cooks = await User.find(cookFilter).select('_id');

  const filter = {
    cook: { $in: cooks.map((c) => c._id) },
    menuDate: date,
    isActive: true,
    quantityAvailable: { $gt: 0 },
  };
  if (cook) filter.cook = { $in: cooks.map((c) => c._id).filter((id) => String(id) === cook) };
  if (q) filter.name = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  if (isVeg === 'true' || isVeg === 'false') filter.isVeg = isVeg === 'true';
  if (maxPrice) filter.price = { $lte: Number(maxPrice) };

  const meals = await Meal.find(filter).populate('cook', cookFields).sort({ createdAt: -1 });
  ok(res, meals);
});

// GET /api/meals/:id  (public)
exports.getMeal = asyncHandler(async (req, res) => {
  const meal = await Meal.findById(req.params.id).populate('cook', cookFields);
  if (!meal || !meal.isActive) throw new ApiError(404, 'Meal not found');
  ok(res, meal);
});

// GET /api/cooks  (public) - verified kitchens
exports.listCooks = asyncHandler(async (req, res) => {
  const cooks = await User.find({ role: 'cook', isVerified: true, isActive: true }).select(cookFields);
  ok(res, cooks);
});
