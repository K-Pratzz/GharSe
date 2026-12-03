require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Meal = require('./models/Meal');
const Order = require('./models/Order');
const { todayStr } = require('./utils/helpers');

(async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/gharse');
  await Promise.all([User.deleteMany(), Meal.deleteMany(), Order.deleteMany()]);

  await User.create({ name: 'GharSe Admin', email: 'admin@gharse.in', password: 'Admin@123', role: 'admin' });

  const customer = await User.create({
    name: 'Riya Sharma', email: 'customer@gharse.in', password: 'Customer@123', role: 'customer',
    phone: '9876543210', address: 'PG 12, Sector 3', area: 'Sector 3',
  });

  const [asha, meena, kavita] = await User.create([
    { name: 'Asha Devi', email: 'asha@gharse.in', password: 'Cook@123', role: 'cook', kitchenName: "Asha's Rasoi",
      bio: 'Punjabi comfort food, less oil, more love.', area: 'Sector 3', phone: '9811111111', isVerified: true },
    { name: 'Meena Iyer', email: 'meena@gharse.in', password: 'Cook@123', role: 'cook', kitchenName: 'Meena Meals',
      bio: 'South Indian tiffin and filter coffee.', area: 'Sector 5', phone: '9822222222', isVerified: true },
    { name: 'Kavita Singh', email: 'kavita@gharse.in', password: 'Cook@123', role: 'cook', kitchenName: "Kavita's Kitchen",
      bio: 'Awaiting verification.', area: 'Sector 3', phone: '9833333333', isVerified: false },
  ]);

  const d = todayStr();
  const meals = await Meal.create([
    { cook: asha._id, name: 'Rajma Chawal', description: 'Slow-cooked rajma with jeera rice and salad', price: 90, isVeg: true, quantityAvailable: 15, quantityPublished: 15, menuDate: d },
    { cook: asha._id, name: 'Aloo Paratha (2) + Curd', description: 'Stuffed parathas with white butter', price: 70, isVeg: true, quantityAvailable: 20, quantityPublished: 20, menuDate: d },
    { cook: asha._id, name: 'Chicken Curry Thali', description: 'Home-style chicken curry, 2 rotis, rice', price: 140, isVeg: false, quantityAvailable: 8, quantityPublished: 8, menuDate: d },
    { cook: meena._id, name: 'Idli Sambar (4)', description: 'Soft idlis, sambar and two chutneys', price: 60, isVeg: true, quantityAvailable: 25, quantityPublished: 25, menuDate: d },
    { cook: meena._id, name: 'Lemon Rice + Curd Rice', description: 'Tangy lemon rice with curd rice and pickle', price: 80, isVeg: true, quantityAvailable: 12, quantityPublished: 12, menuDate: d },
    { cook: asha._id, name: 'Rajma Chawal', description: 'Slow-cooked rajma with jeera rice and salad', price: 90, isVeg: true, quantityAvailable: 15, quantityPublished: 15, menuDate: d, isRecurring: true },
  ]);

  await Order.create({
    orderNumber: 'GS-SEED01', customer: customer._id, cook: asha._id,
    items: [{ meal: meals[0]._id, name: meals[0].name, price: meals[0].price, quantity: 2 }],
    totalAmount: 180, commission: 18, fulfilmentType: 'pickup', status: 'completed',
  });

  console.log('Seed complete.\n  Admin:    admin@gharse.in    / Admin@123\n  Customer: customer@gharse.in / Customer@123\n  Cook:     asha@gharse.in     / Cook@123 (verified)\n  Cook:     kavita@gharse.in   / Cook@123 (pending verification)');
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
