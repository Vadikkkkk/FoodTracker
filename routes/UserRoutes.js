const express = require("express");
const router = express.Router();
const User = require("../models/User");

// 1. POST /api/users Добавить пользователя
router.post("/", async (req, res) => {
  try {
    const user = new User({
      name: req.body.name,
      email: req.body.email,
      birth_date: req.body.birth_date,
      weight_kg: req.body.weight_kg,
      height_cm: req.body.height_cm,
      gender: req.body.gender
    });

    const savedUser = await user.save();
    res.json(savedUser);

  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 2. GET /api/users Получить список всех пользователей
router.get("/", async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 3. DELETE /api/users/:id Удалить пользователя
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await User.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ message: "User deleted successfully" });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
