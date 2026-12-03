const Meal = require('../models/Meal');
const { todayStr } = require('./helpers');

async function rollOverRecurringMeals() {
  const today = todayStr();
  await Meal.updateMany({ isRecurring: true, menuDate: { $ne: today } }, [
    { $set: { menuDate: today, quantityAvailable: '$quantityPublished' } },
  ]);
}

module.exports = { rollOverRecurringMeals };