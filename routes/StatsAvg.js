const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const Meal = require("../models/Meal");

router.get("/average", async (req, res) => {
  try {
    const { user_id, from, to } = req.query;

    if (!user_id || !from || !to) {
      return res.status(400).json({ error: "user_id, from and to are required" });
    }

    // Считаем количество дней
    const fromDate = new Date(from);
    const toDate = new Date(to);
    const daysCount = Math.ceil((toDate - fromDate) / (1000 * 60 * 60 * 24)) + 1;

    if (daysCount <= 0) {
      return res.status(400).json({ error: "Invalid date range" });
    }

    const stats = await Meal.aggregate([
      {
        $match: {
          user_id: new mongoose.Types.ObjectId(user_id),
          date: { $gte: from, $lte: to }
        }
      },
      {
        $lookup: {
          from: "foods",
          localField: "food_id",
          foreignField: "_id",
          as: "food"
        }
      },
      { $unwind: "$food" },

      // Группируем ВСЁ сразу
      {
        $group: {
          _id: null,
          total_calories: {
            $sum: {
              $multiply: [
                "$weight",
                { $divide: ["$food.calories_per_100g", 100] }
              ]
            }
          },
          total_proteins: {
            $sum: {
              $multiply: [
                "$weight",
                { $divide: ["$food.proteins_per_100g", 100] }
              ]
            }
          },
          total_fats: {
            $sum: {
              $multiply: [
                "$weight",
                { $divide: ["$food.fats_per_100g", 100] }
              ]
            }
          },
          total_carbs: {
            $sum: {
              $multiply: [
                "$weight",
                { $divide: ["$food.carbs_per_100g", 100] }
              ]
            }
          }
        }
      }
    ]);

    const totals = stats[0] || {
      total_calories: 0,
      total_proteins: 0,
      total_fats: 0,
      total_carbs: 0
    };

    // Считаем среднее вручную
    res.json({
      avg_calories: totals.total_calories / daysCount,
      avg_proteins: totals.total_proteins / daysCount,
      avg_fats: totals.total_fats / daysCount,
      avg_carbs: totals.total_carbs / daysCount
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


module.exports = router;
