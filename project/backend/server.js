require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const courseRoutes = require("./routes/courseRoutes");
const progressRoutes = require("./routes/progressRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();

// Connect DB with auto-fallback & auto-seeding
connectDB();

app.use(cors({ origin: "*" }));
app.use(express.json());

// API Health
app.get("/api/health", (req, res) =>
  res.json({
    status: "ok",
    service: "LMS Backend API",
    timestamp: new Date().toISOString(),
  })
);

// API Endpoints
app.use("/api/auth", authRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/progress", progressRoutes);
app.use("/api/admin", adminRoutes);

// Serve static frontend in production / unified hosting
const frontendDistPath = path.join(__dirname, "../frontend/dist");
app.use(express.static(frontendDistPath));

app.get("*", (req, res) => {
  res.sendFile(path.join(frontendDistPath, "index.html"));
});

// Fallback error handler
app.use((err, req, res, next) => {
  console.error("Express Error:", err);
  res.status(500).json({ message: "Internal server error", error: err.message });
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`🚀 LMS unified server running on port ${PORT}`));
