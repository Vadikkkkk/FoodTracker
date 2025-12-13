const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const User = require("./models/User");
const Food = require("./models/Food");
const Meal = require("./models/Meal");
const foodRoutes = require("./routes/FoodRoutes");
const userRoutes = require("./routes/UserRoutes");
const mealsRoutes = require("./routes/MealRoutes");
const statsRoutes = require("./routes/Stats");
const statsAvgRoutes = require("./routes/StatsAvg");


const app = express();
app.use(express.json());
app.use(cors());
app.use("/api/foods", foodRoutes);
app.use("/api/users", userRoutes);
app.use("/api/meals", mealsRoutes);
app.use("/api/stats", statsAvgRoutes);
app.use("/api/stats", statsRoutes);



// Подключение к MongoDB
mongoose.connect("mongodb://localhost:27017/foodtracker")
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.error(err));

// Тестовый эндпоинт
app.get("/", (req, res) => {
  res.json({ message: "API is working!" });
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
