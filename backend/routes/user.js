const express = require("express");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

/**
 * GET /user/me
 * Protected route
 */
router.get("/me", authMiddleware, (req, res) => {
  res.json({
    message: "Authenticated user",
    user: req.user
  });
});

module.exports = router;
