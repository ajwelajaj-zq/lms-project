const express = require("express");
const Course = require("../models/Course");
const User = require("../models/User");
const Progress = require("../models/Progress");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

// GET /api/courses - public catalog with search, category, level & sorting
router.get("/", async (req, res) => {
  try {
    const { search = "", category, level, sort = "popular" } = req.query;
    const filter = { published: true };

    if (category && category !== "All") filter.category = category;
    if (level && level !== "All") filter.level = level;
    if (search.trim()) {
      filter.$or = [
        { title: { $regex: search.trim(), $options: "i" } },
        { subtitle: { $regex: search.trim(), $options: "i" } },
        { description: { $regex: search.trim(), $options: "i" } },
      ];
    }

    let query = Course.find(filter).populate("instructor", "name email");

    if (sort === "highest-rated") query = query.sort({ rating: -1, reviewCount: -1 });
    else if (sort === "newest") query = query.sort({ createdAt: -1 });
    else if (sort === "price-low") query = query.sort({ price: 1 });
    else if (sort === "price-high") query = query.sort({ price: -1 });
    else query = query.sort({ reviewCount: -1, rating: -1 });

    const courses = await query.exec();
    res.json(courses);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch courses", error: err.message });
  }
});

// GET /api/courses/:id - single course detail
router.get("/:id", async (req, res) => {
  try {
    const course = await Course.findById(req.params.id).populate("instructor", "name email");
    if (!course) return res.status(404).json({ message: "Course not found" });
    res.json(course);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch course", error: err.message });
  }
});

// POST /api/courses - instructors/admins create a course
router.post("/", protect, authorize("instructor", "admin"), async (req, res) => {
  try {
    const {
      title,
      subtitle,
      description,
      category,
      level,
      badge,
      price,
      lessons,
      quiz,
      whatYouWillLearn,
      prerequisites,
      thumbnail,
      published,
    } = req.body;

    const course = await Course.create({
      title,
      subtitle: subtitle || "",
      description,
      category: category || "General",
      level: level || "All Levels",
      badge: badge || "",
      price: typeof price === "number" ? price : Number(price) || 0,
      thumbnail:
        thumbnail ||
        "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80",
      lessons: lessons && lessons.length > 0 ? lessons : [],
      quiz: quiz || [],
      whatYouWillLearn: whatYouWillLearn || [],
      prerequisites: prerequisites || [],
      instructor: req.user.id,
      published: published !== undefined ? published : true,
    });

    const populated = await Course.findById(course._id).populate("instructor", "name email");
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: "Failed to create course", error: err.message });
  }
});

// PUT /api/courses/:id - instructor (owner) or admin updates a course
router.put("/:id", protect, authorize("instructor", "admin"), async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });

    if (req.user.role !== "admin" && String(course.instructor) !== req.user.id) {
      return res.status(403).json({ message: "You can only edit your own courses" });
    }

    Object.assign(course, req.body);
    await course.save();

    const updated = await Course.findById(course._id).populate("instructor", "name email");
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: "Failed to update course", error: err.message });
  }
});

// DELETE /api/courses/:id - instructor (owner) or admin deletes a course
router.delete("/:id", protect, authorize("instructor", "admin"), async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });

    if (req.user.role !== "admin" && String(course.instructor) !== req.user.id) {
      return res.status(403).json({ message: "You can only delete your own courses" });
    }

    await Course.findByIdAndDelete(req.params.id);
    await Progress.deleteMany({ course: req.params.id });

    res.json({ message: "Course deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete course", error: err.message });
  }
});

// POST /api/courses/:id/enroll - student enrolls in a course
router.post("/:id/enroll", protect, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });

    const user = await User.findById(req.user.id);
    const already = user.enrolledCourses.some((e) => String(e.course) === req.params.id);
    if (already) return res.status(409).json({ message: "Already enrolled in this course" });

    user.enrolledCourses.push({ course: course._id, enrolledAt: new Date() });
    await user.save();

    const progress = await Progress.create({
      user: user._id,
      course: course._id,
      completionPercent: 0,
      lessonProgress: course.lessons.map((l) => ({
        lesson: l._id,
        lastTimestamp: 0,
        completed: false,
      })),
      notes: [],
    });

    res.status(201).json({ message: "Enrolled successfully", progress });
  } catch (err) {
    res.status(500).json({ message: "Enrollment failed", error: err.message });
  }
});

// POST /api/courses/:id/reviews - submit a course review
router.post("/:id/reviews", protect, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    if (!rating || !comment) {
      return res.status(400).json({ message: "Rating (1-5) and comment are required" });
    }

    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });

    const user = await User.findById(req.user.id);

    course.reviews.push({
      user: user._id,
      userName: user.name,
      rating: Number(rating),
      comment,
      createdAt: new Date(),
    });

    const totalRatings = course.reviews.reduce((sum, r) => sum + r.rating, 0);
    course.reviewCount = course.reviews.length;
    course.rating = Number((totalRatings / course.reviews.length).toFixed(1));

    await course.save();
    res.status(201).json({ message: "Review posted successfully", reviews: course.reviews, rating: course.rating });
  } catch (err) {
    res.status(500).json({ message: "Failed to post review", error: err.message });
  }
});

module.exports = router;
