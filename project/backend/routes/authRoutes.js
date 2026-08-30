const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { protect } = require("../middleware/auth");

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "lms_super_secret_jwt_key_2026";

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role, name: user.name, email: user.email }, JWT_SECRET, {
    expiresIn: "7d",
  });

// POST /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }
    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ message: "Email already registered" });

    // Allow student or instructor signup
    const safeRole = ["student", "instructor"].includes(role) ? role : "student";

    const user = await User.create({ name, email, password, role: safeRole });
    const token = signToken(user);
    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ message: "Registration failed", error: err.message });
  }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    const token = signToken(user);
    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ message: "Login failed", error: err.message });
  }
});

// POST /api/auth/demo-login - Quick login for evaluation
router.post("/demo-login", async (req, res) => {
  try {
    const { role = "student" } = req.body;
    let targetEmail = "student@example.com";
    if (role === "admin") targetEmail = "admin@example.com";
    if (role === "instructor") targetEmail = "instructor@example.com";

    let user = await User.findOne({ email: targetEmail });
    if (!user) {
      user = await User.findOne({ role });
    }
    if (!user) {
      return res.status(404).json({ message: `No demo account found for role: ${role}` });
    }

    const token = signToken(user);
    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ message: "Demo login failed", error: err.message });
  }
});

// GET /api/auth/me - current user info
router.get("/me", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch profile", error: err.message });
  }
});

module.exports = router;
