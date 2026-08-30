const express = require("express");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");
const { protect } = require("../middleware/auth");
const { mockUsers, JWT_SECRET } = require("../config/mockStore");

const router = express.Router();

const signToken = (user) =>
  jwt.sign(
    { id: user._id, role: user.role, name: user.name, email: user.email },
    JWT_SECRET,
    { expiresIn: "7d" }
  );

const isMongoActive = () => mongoose.connection.readyState === 1;

// POST /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }

    const safeRole = ["student", "instructor"].includes(role) ? role : "student";

    if (!isMongoActive()) {
      const existing = mockUsers.find((u) => u.email === email);
      if (existing) return res.status(409).json({ message: "Email already registered" });

      const newUser = {
        _id: "user_" + Date.now(),
        name,
        email,
        password,
        role: safeRole,
        enrolledCourses: [],
      };
      mockUsers.push(newUser);
      const token = signToken(newUser);
      return res.status(201).json({
        token,
        user: { id: newUser._id, name: newUser.name, email: newUser.email, role: newUser.role },
      });
    }

    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ message: "Email already registered" });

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

    if (!isMongoActive()) {
      const user = mockUsers.find((u) => u.email.toLowerCase() === (email || "").toLowerCase());
      if (!user || user.password !== password) {
        return res.status(401).json({ message: "Invalid email or password" });
      }
      const token = signToken(user);
      return res.json({
        token,
        user: { id: user._id, name: user.name, email: user.email, role: user.role },
      });
    }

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

// POST /api/auth/demo-login
router.post("/demo-login", async (req, res) => {
  try {
    const { role = "student" } = req.body;
    let targetEmail = "student@example.com";
    if (role === "admin") targetEmail = "admin@example.com";
    if (role === "instructor") targetEmail = "instructor@example.com";

    if (!isMongoActive()) {
      let user = mockUsers.find((u) => u.email === targetEmail) || mockUsers.find((u) => u.role === role);
      if (!user) {
        user = mockUsers[0];
      }
      const token = signToken(user);
      return res.json({
        token,
        user: { id: user._id, name: user.name, email: user.email, role: user.role },
      });
    }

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

// GET /api/auth/me
router.get("/me", protect, async (req, res) => {
  try {
    if (!isMongoActive()) {
      const user = mockUsers.find((u) => String(u._id) === String(req.user.id));
      if (!user) return res.status(404).json({ message: "User not found" });
      const { password, ...safeUser } = user;
      return res.json(safeUser);
    }

    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch profile", error: err.message });
  }
});

module.exports = router;
