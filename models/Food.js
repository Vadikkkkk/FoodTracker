const mongoose = require("mongoose");

const FoodSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },

  calories_per_100g: {
    type: Number,
    required: true,
    min: 0
  },

  proteins_per_100g: {
    type: Number,
    required: true,
    min: 0
  },

  fats_per_100g: {
    type: Number,
    required: true,
    min: 0
  },

  carbs_per_100g: {
    type: Number,
    required: true,
    min: 0
  }
});

module.exports = mongoose.model("Food", FoodSchema);
