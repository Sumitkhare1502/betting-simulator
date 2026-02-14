
console.log("AUTH ROUTES FILE LOADED");
const express = require("express");
const bcrypt = require("bcryptjs");
const { generateToken } = require("../utils/jwt");

const router = express.Router();

// TEMP in-memory user store (DB comes later)
const users = [];

/**
 * POST /auth/register
 */
router.post("/register", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password required" });
  }

  const existing = users.find(u => u.email === email);
  if (existing) {
    return res.status(400).json({ error: "User already exists" });
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = {
    id: users.length + 1,
    email,
    passwordHash,
    createdAt: new Date()
  };

  users.push(user);

  return res.json({ message: "User registered successfully" });
});

/**
 * POST /auth/login
 */
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = users.find(u => u.email === email);
  if (!user) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const token = generateToken({ userId: user.id });

  return res.json({
    message: "Login successful",
    token
  });
});

module.exports = router;
