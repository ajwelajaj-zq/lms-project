const express = require("express");
const mongoose = require("mongoose");
const User = require("../models/User");
const Course = require("../models/Course");
const Progress = require("../models/Progress");
const { protect, authorize } = require("../middleware/auth");
const { mockUsers, mockCourses, mockProgress } = require("../config/mockStore");

const router = express.Router();
const isMongoActive = () => mongoose.connection.readyState === 1;

// GET /api/admin/users
router.get("/users", protect, authorize("admin"), async (req, res) => {
  try {
    if (!isMongoActive()) {
      return res.json(
        mockUsers.map((u) => ({
          _id: u._id,
          name: u.name,
          email: u.email,
          role: u.role,
          enrolledCourses: u.enrolledCourses || [],
          createdAt: new Date(),
        }))
      );
    }

    const users = await User.find()
      .select("-password")
      .populate("enrolledCourses.course", "title")
      .sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch users", error: err.message });
  }
});

// PUT /api/admin/users/:id/role
router.put("/users/:id/role", protect, authorize("admin"), async (req, res) => {
  try {
    const { role } = req.body;
    if (!["student", "instructor", "admin"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    if (!isMongoActive()) {
      const user = mockUsers.find((u) => String(u._id) === String(req.params.id));
      if (!user) return res.status(404).json({ message: "User not found" });
      user.role = role;
      return res.json(user);
    }

    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Failed to update role", error: err.message });
  }
});

// DELETE /api/admin/users/:id
router.delete("/users/:id", protect, authorize("admin"), async (req, res) => {
  try {
    if (!isMongoActive()) {
      const idx = mockUsers.findIndex((u) => String(u._id) === String(req.params.id));
      if (idx !== -1) mockUsers.splice(idx, 1);
      return res.json({ message: "User deleted successfully" });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (String(user._id) === req.user.id) {
      return res.status(400).json({ message: "Cannot delete your own admin account" });
    }

    await User.findByIdAndDelete(req.params.id);
    await Progress.deleteMany({ user: req.params.id });
    res.json({ message: "User deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete user", error: err.message });
  }
});

// GET /api/admin/analytics
router.get("/analytics", protect, authorize("admin", "instructor"), async (req, res) => {
  try {
    if (!isMongoActive()) {
      const courses = mockCourses;
      const totalEnrollments = mockProgress.length;
      const totalRevenue = courses.reduce((acc, c) => acc + (c.price || 0), 0);

      return res.json({
        totalCourses: courses.length,
        totalRevenue,
        totalEnrollments,
        totalStudents: mockUsers.filter((u) => u.role === "student").length,
        totalInstructors: mockUsers.filter((u) => u.role === "instructor").length,
        perCourse: courses.map((c) => ({
          courseId: c._id,
          title: c.title,
          category: c.category,
          price: c.price,
          instructorName: c.instructor?.name || "Instructor",
          enrollments: 1,
          avgCompletion: 50,
          revenue: c.price,
          published: true,
        })),
      });
    }

    const isInstructorOnly = req.user.role === "instructor";
    const filter = isInstructorOnly ? { instructor: req.user.id } : {};
    const courses = await Course.find(filter).populate("instructor", "name email");
    const courseIds = courses.map((c) => c._id);

    const enrollmentCounts = await Progress.aggregate([
      { $match: { course: { $in: courseIds } } },
      { $group: { _id: "$course", enrollments: { $sum: 1 }, avgCompletion: { $avg: "$completionPercent" } } },
    ]);

    const totalEnrollments = enrollmentCounts.reduce((sum, e) => sum + e.enrollments, 0);

    const totalRevenue = courses.reduce((sum, c) => {
      const enrolled = enrollmentCounts.find((e) => String(e._id) === String(c._id));
      return sum + (enrolled ? enrolled.enrollments * c.price : 0);
    }, 0);

    let totalStudents = 0;
    let totalInstructors = 0;
    if (!isInstructorOnly) {
      totalStudents = await User.countDocuments({ role: "student" });
      totalInstructors = await User.countDocuments({ role: "instructor" });
    }

    res.json({
      totalCourses: courses.length,
      totalRevenue,
      totalEnrollments,
      totalStudents,
      totalInstructors,
      perCourse: courses.map((c) => {
        const stats = enrollmentCounts.find((e) => String(e._id) === String(c._id));
        const enrollments = stats ? stats.enrollments : 0;
        return {
          courseId: c._id,
          title: c.title,
          category: c.category,
          price: c.price,
          instructorName: c.instructor?.name || "Unknown",
          enrollments,
          avgCompletion: stats ? Math.round(stats.avgCompletion) : 0,
          revenue: enrollments * c.price,
          published: c.published,
        };
      }),
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch analytics", error: err.message });
  }
});

module.exports = router;
