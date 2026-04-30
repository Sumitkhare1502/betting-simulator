require('dotenv').config();
const connectDB = require("./config/db");


const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/user");
const walletRoutes = require("./routes/wallet");

const app = express();

app.use(cors());
app.use(express.json());

// Mount routes
app.use("/auth", authRoutes);
app.use("/user", userRoutes);
app.use("/wallet", walletRoutes);

app.get("/health", (req, res) => {
  res.json({ status: "Backend is running 🚀" });
});
const PORT = 5000;

connectDB();
app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
