const mongoose = require("mongoose");

const MealSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  food_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Food",
    required: true
  },

  weight: {
    type: Number,
    required: true
  },

  date: {
    type: String,     // YYYY-MM-DD
    required: true
  }
});

module.exports = mongoose.model("Meal", MealSchema);
