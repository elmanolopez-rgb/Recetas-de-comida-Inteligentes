require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { initDB } = require("./db");

const authRoutes = require("./routes/auth");
const ingredientRoutes = require("./routes/ingredients");
const recipeRoutes = require("./routes/recipes");
const shoppingRoutes = require("./routes/shopping");

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: "*" }));
app.use(express.json());

app.get("/", (req, res) => res.json({ status: "FridgeChef API running 🍽️" }));

app.use("/api/auth", authRoutes);
app.use("/api/ingredients", ingredientRoutes);
app.use("/api/recipes", recipeRoutes);
app.use("/api/shopping", shoppingRoutes);

initDB().then(() => {
  app.listen(PORT, () => console.log(`🚀 Server on port ${PORT}`));
});
