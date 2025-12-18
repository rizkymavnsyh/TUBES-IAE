const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
  menuId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  name: {
    type: String,
    required: true
  },
  description: {
    type: String
  },
  category: {
    type: String,
    required: true,
    index: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  image: {
    type: String
  },
  ingredients: [{
    ingredientId: String,
    ingredientName: String,
    quantity: Number,
    unit: String
  }],
  available: {
    type: Boolean,
    default: true,
    index: true
  },
  preparationTime: {
    type: Number,
    default: 15 // minutes
  },
  tags: [String],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

menuItemSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Menu', menuItemSchema);

