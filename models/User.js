const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },

  email: {
    type: String,
    required: true,
    unique: true,        
    lowercase: true
  },

  birth_date: {
    type: String,        // YYYY-MM-DD
    required: true
  },

  weight_kg: {
    type: Number,
    required: true,
    min: 1
  },

  height_cm: {
    type: Number,
    required: true,
    min: 30
  },

  gender: {
    type: String,
    enum: ["male", "female"],   // контролируем допустимые значения
    required: true
  }
});

module.exports = mongoose.model("User", UserSchema);
