const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Meal = require("../models/Meal");
const Food = require("../models/Food");

router.get("/", async (req, res) => {
    try {
        const { user_id, date } = req.query;

        if (!user_id || !date) {
            return res.status(400).json({ error: "user_id and date are required" });
        }

        // Проверка корректности ObjectId
        if (!mongoose.Types.ObjectId.isValid(user_id)) {
            return res.status(400).json({ error: "Invalid user_id format" });
        }

        const stats = await Meal.aggregate([
            // 1) Фильтр по пользователю и дате
            {
                $match: {
                    user_id: new mongoose.Types.ObjectId(user_id),
                    date: date
                }
            },

            // 2) Подтягиваем данные еды
            {
                $lookup: {
                    from: "foods",
                    localField: "food_id",
                    foreignField: "_id",
                    as: "food"
                }
            },

            // 3) food — массив, делаем объект
            { $unwind: "$food" },

            // 4) Группировка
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
                    },

                    unique_foods: { $addToSet: "$food_id" }
                }
            },

            // 5) Финальное представление
            {
                $project: {
                    _id: 0,
                    total_calories: 1,
                    total_proteins: 1,
                    total_fats: 1,
                    total_carbs: 1,
                    unique_foods_count: { $size: "$unique_foods" }
                }
            }
        ]);

        // Если нет записей → вернуть нули
        res.json(
            stats[0] || {
                total_calories: 0,
                total_proteins: 0,
                total_fats: 0,
                total_carbs: 0,
                unique_foods_count: 0
            }
        );

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});


router.get("/top_products", async (req, res) => {
    try {
        const { user_id, from, to } = req.query;

        if (!user_id || !from || !to) {
            return res.status(400).json({ error: "user_id, from and to are required" });
        }

        const topProducts = await Meal.aggregate([
            {
                $match: {
                    user_id: new mongoose.Types.ObjectId(user_id),
                    date: { $gte: from, $lte: to }
                }
            },

            // группировка по продуктам: считаем количество употреблений
            {
                $group: {
                    _id: "$food_id",
                    count: { $sum: 1 }
                }
            },

            // сортируем по количеству
            { $sort: { count: -1 } },

            // берем только 3
            { $limit: 3 },

            // подгружаем данные продукта
            {
                $lookup: {
                    from: "foods",
                    localField: "_id",
                    foreignField: "_id",
                    as: "food"
                }
            },
            { $unwind: "$food" },

            {
                $project: {
                    _id: 0,
                    food_id: "$food._id",
                    name: "$food.name",
                    count: 1
                }
            }
        ]);

        res.json(topProducts);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
