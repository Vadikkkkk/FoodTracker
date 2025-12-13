const express = require("express");
const router = express.Router();
const Food = require("../models/Food");

// 1. POST /api/foods Добавление нового продукта
router.post("/", async (req, res) => {
  try {
    const food = new Food({
      name: req.body.name,
      calories_per_100g: req.body.calories_per_100g,
      proteins_per_100g: req.body.proteins_per_100g,
      fats_per_100g: req.body.fats_per_100g,
      carbs_per_100g: req.body.carbs_per_100g,
    });

    const savedFood = await food.save();
    res.json(savedFood);

  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 2. GET /api/foods Получение всех продуктов
router.get("/", async (req, res) => {
  try {
    const foods = await Food.find();
    res.json(foods);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 3. DELETE /api/foods/:id Удаление продукта
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Food.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ error: "Food not found" });
    }

    res.json({ message: "Deleted successfully" });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
