const express = require("express");
const router = express.Router();
const Meal = require("../models/Meal");


// 1. POST /api/meals — добавить прием пищи
router.post("/", async (req, res) => {
  try {
    const { user_id, food_id, weight, date } = req.body;

    const meal = new Meal({
      user_id,
      food_id,
      weight,
      date
    });

    await meal.save();
    res.status(201).json({ message: "Meal added", meal });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 2. GET /api/meals — получить список всех приемов пищи
router.get("/", async (req, res) => {
  try {
    const meals = await Meal.find()
      .populate("user_id", "name email")
      .populate("food_id", "name calories_per_100g proteins_per_100g fats_per_100g carbs_per_100g");

    res.json(meals);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 3. DELETE /api/meals/:id — удалить прием пищи
router.delete("/:id", async (req, res) => {
  try {
    await Meal.findByIdAndDelete(req.params.id);
    res.json({ message: "Meal deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
