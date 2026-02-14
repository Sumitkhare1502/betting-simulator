const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/auth");
const Transaction = require("../models/Transaction");

// CREDIT
router.post("/credit", authMiddleware, async (req, res) => {
  const { amount } = req.body;

  if (!amount || amount <= 0) {
    return res.status(400).json({ message: "Invalid amount" });
  }

  await Transaction.create({
    userId: req.user.userId,
    type: "credit",
    amount,
  });

  res.json({ message: "Amount credited" });
});

// DEBIT
router.post("/debit", authMiddleware, async (req, res) => {
  const { amount } = req.body;

  if (!amount || amount <= 0) {
    return res.status(400).json({ message: "Invalid amount" });
  }

  const balance = await calculateBalance(req.user.userId);

  if (balance < amount) {
    return res.status(400).json({ message: "Insufficient balance" });
  }

  await Transaction.create({
    userId: req.user.userId,
    type: "debit",
    amount,
  });

  res.json({ message: "Amount debited" });
});

// BALANCE
router.get("/balance", authMiddleware, async (req, res) => {
  const balance = await calculateBalance(req.user.userId);
  res.json({ balance });
});

// BALANCE CALCULATOR
async function calculateBalance(userId) {
  const transactions = await Transaction.find({ userId });

  return transactions.reduce((total, tx) => {
    if (tx.type === "credit") return total + tx.amount;
    if (tx.type === "debit") return total - tx.amount;
    return total;
  }, 0);
}

module.exports = router;
// DEBIT MONEY
router.post("/debit", authMiddleware, async (req, res) => {
  try {
    const { amount } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: "Invalid amount" });
    }

    const userId = req.user.userId;

    // Calculate current balance
    const transactions = await Transaction.find({ userId });

    const balance = transactions.reduce((total, tx) => {
      if (tx.type === "credit") return total + tx.amount;
      if (tx.type === "debit") return total - tx.amount;
      return total;
    }, 0);

    if (balance < amount) {
      return res.status(400).json({ message: "Insufficient balance" });
    }

    // Save debit transaction
    await Transaction.create({
      userId,
      type: "debit",
      amount
    });

    res.json({ message: "Amount debited successfully" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});
// POST /wallet/debit
router.post("/debit", authMiddleware, async (req, res) => {
  const { amount } = req.body;

  if (!amount || amount <= 0) {
    return res.status(400).json({ message: "Invalid amount" });
  }

  try {
    // Get user transactions
    const transactions = await Transaction.find({ userId: req.user.userId });

    // Calculate balance
    const balance = transactions.reduce((total, tx) => {
      if (tx.type === "credit") return total + tx.amount;
      if (tx.type === "debit") return total - tx.amount;
      return total;
    }, 0);

    if (balance < amount) {
      return res.status(400).json({ message: "Insufficient balance" });
    }

    // Create debit transaction
    await Transaction.create({
      userId: req.user.userId,
      type: "debit",
      amount
    });

    res.json({ message: "Amount debited successfully" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});
router.get("/summary", authMiddleware, async (req, res) => {
  try {
    const transactions = await Transaction.find({ userId: req.user.userId });

    const totalCredit = transactions
      .filter(t => t.type === "credit")
      .reduce((sum, t) => sum + t.amount, 0);

    const totalDebit = transactions
      .filter(t => t.type === "debit")
      .reduce((sum, t) => sum + t.amount, 0);

    const balance = totalCredit - totalDebit;

    res.json({
      totalTransactions: transactions.length,
      totalCredit,
      totalDebit,
      balance
    });

  } catch (err) {
    res.status(500).json({ error: "Failed to fetch summary" });
  }
});
