const express = require("express");
const mongoose = require("mongoose");
const Course = require("../models/Course");
const User = require("../models/User");
const Progress = require("../models/Progress");
const { protect, authorize } = require("../middleware/auth");
const { mockCourses, mockUsers, mockProgress } = require("../config/mockStore");

const router = express.Router();
const isMongoActive = () => mongoose.connection.readyState === 1;

// GET /api/courses
router.get("/", async (req, res) => {
  try {
    const { search = "", category, level, sort = "popular" } = req.query;

    if (!isMongoActive()) {
      let filtered = [...mockCourses];
      if (category && category !== "All") {
        filtered = filtered.filter((c) => c.category.toLowerCase() === category.toLowerCase());
      }
      if (level && level !== "All") {
        filtered = filtered.filter((c) => c.level?.toLowerCase() === level.toLowerCase());
      }
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        filtered = filtered.filter(
          (c) =>
            c.title.toLowerCase().includes(q) ||
            (c.subtitle && c.subtitle.toLowerCase().includes(q)) ||
            (c.description && c.description.toLowerCase().includes(q))
        );
      }
      return res.json(filtered);
    }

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

// GET /api/courses/:id
router.get("/:id", async (req, res) => {
  try {
    if (!isMongoActive()) {
      const course = mockCourses.find((c) => String(c._id) === String(req.params.id));
      if (!course) return res.status(404).json({ message: "Course not found" });
      return res.json(course);
    }

    const course = await Course.findById(req.params.id).populate("instructor", "name email");
    if (!course) return res.status(404).json({ message: "Course not found" });
    res.json(course);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch course", error: err.message });
  }
});

// POST /api/courses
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

    if (!isMongoActive()) {
      const newCourse = {
        _id: "course_" + Date.now(),
        title,
        subtitle: subtitle || "",
        description,
        category: category || "General",
        level: level || "Beginner",
        badge: badge || "New",
        price: Number(price) || 0,
        thumbnail: thumbnail || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80",
        lessons: lessons || [{ _id: "l_1", title: "Lesson 1: Intro", videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4", duration: 300 }],
        quiz: quiz || [],
        whatYouWillLearn: whatYouWillLearn || [],
        prerequisites: prerequisites || [],
        instructor: { _id: req.user.id, name: req.user.name, email: req.user.email },
        rating: 5,
        reviewCount: 0,
        reviews: [],
        published: true,
      };
      mockCourses.push(newCourse);
      return res.status(201).json(newCourse);
    }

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

// DELETE /api/courses/:id
router.delete("/:id", protect, authorize("instructor", "admin"), async (req, res) => {
  try {
    if (!isMongoActive()) {
      const idx = mockCourses.findIndex((c) => String(c._id) === String(req.params.id));
      if (idx !== -1) mockCourses.splice(idx, 1);
      return res.json({ message: "Course deleted successfully" });
    }

    await Course.findByIdAndDelete(req.params.id);
    await Progress.deleteMany({ course: req.params.id });
    res.json({ message: "Course deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete course", error: err.message });
  }
});

// POST /api/courses/:id/enroll
router.post("/:id/enroll", protect, async (req, res) => {
  try {
    if (!isMongoActive()) {
      const course = mockCourses.find((c) => String(c._id) === String(req.params.id));
      if (!course) return res.status(404).json({ message: "Course not found" });

      let user = mockUsers.find((u) => String(u._id) === String(req.user.id));
      if (user) {
        if (!user.enrolledCourses) user.enrolledCourses = [];
        if (!user.enrolledCourses.some((e) => String(e.course) === req.params.id)) {
          user.enrolledCourses.push({ course: course._id, enrolledAt: new Date() });
        }
      }

      let prog = mockProgress.find(
        (p) => String(p.user) === String(req.user.id) && String(p.course?._id || p.course) === String(course._id)
      );

      if (!prog) {
        prog = {
          _id: "prog_" + Date.now(),
          user: req.user.id,
          course: course,
          completionPercent: 0,
          lessonProgress: (course.lessons || []).map((l) => ({
            lesson: l._id,
            lastTimestamp: 0,
            completed: false,
          })),
          notes: [],
        };
        mockProgress.push(prog);
      }

      return res.status(201).json({ message: "Enrolled successfully", progress: prog });
    }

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

// POST /api/courses/:id/reviews
router.post("/:id/reviews", protect, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    if (!isMongoActive()) {
      const course = mockCourses.find((c) => String(c._id) === String(req.params.id));
      if (!course) return res.status(404).json({ message: "Course not found" });
      if (!course.reviews) course.reviews = [];
      course.reviews.push({
        userName: req.user.name,
        rating: Number(rating) || 5,
        comment: comment || "Great course!",
      });
      return res.status(201).json({ message: "Review posted", reviews: course.reviews, rating: 5 });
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
    await course.save();
    res.status(201).json({ message: "Review posted successfully", reviews: course.reviews, rating: course.rating });
  } catch (err) {
    res.status(500).json({ message: "Failed to post review", error: err.message });
  }
});

module.exports = router;
