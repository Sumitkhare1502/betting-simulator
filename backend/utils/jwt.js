const jwt = require("jsonwebtoken");

const JWT_SECRET = "dev_secret_key"; // later move to .env

function generateToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "1d" });
}

module.exports = { generateToken };
