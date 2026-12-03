const mongoose = require('mongoose');

const mealSchema = new mongoose.Schema(
  {
    cook: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: [true, 'Meal name is required'], trim: true, maxlength: 100 },
    description: { type: String, trim: true, maxlength: 400 },
    price: { type: Number, required: [true, 'Price is required'], min: [1, 'Price must be at least 1'] },
    isVeg: { type: Boolean, default: true },
    quantityAvailable: { type: Number, required: true, min: 0 },
    quantityPublished: { type: Number, required: true, min: 1 },
    menuDate: { type: String, required: true, index: true }, // YYYY-MM-DD
    isActive: { type: Boolean, default: true },
    isRecurring: { type: Boolean, default: false },
  },
  { timestamps: true }
);

mealSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Meal', mealSchema);
