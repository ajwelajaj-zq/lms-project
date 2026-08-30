const express = require("express");
const crypto = require("crypto");
const Progress = require("../models/Progress");
const Course = require("../models/Course");
const User = require("../models/User");
const { protect } = require("../middleware/auth");

const router = express.Router();

// GET /api/progress/:courseId - get current user's progress for a course
router.get("/:courseId", protect, async (req, res) => {
  try {
    const progress = await Progress.findOne({
      user: req.user.id,
      course: req.params.courseId,
    });
    if (!progress) return res.status(404).json({ message: "Not enrolled in this course" });
    res.json(progress);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch progress", error: err.message });
  }
});

// GET /api/progress - dashboard: all courses + completion % for current user
router.get("/", protect, async (req, res) => {
  try {
    const progress = await Progress.find({ user: req.user.id })
      .populate({
        path: "course",
        select: "title subtitle category thumbnail price rating reviewCount lessons level",
        populate: { path: "instructor", select: "name" },
      })
      .sort({ updatedAt: -1 });

    res.json(progress);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch dashboard progress", error: err.message });
  }
});

// PUT /api/progress/:courseId - update timestamp / mark lesson complete
router.put("/:courseId", protect, async (req, res) => {
  try {
    const { lessonId, timestamp, completed } = req.body;
    const progress = await Progress.findOne({ user: req.user.id, course: req.params.courseId });
    if (!progress) return res.status(404).json({ message: "Not enrolled in this course" });

    let entry = progress.lessonProgress.find((lp) => String(lp.lesson) === lessonId);
    if (!entry) {
      // If new lesson added to course dynamically
      entry = { lesson: lessonId, lastTimestamp: 0, completed: false };
      progress.lessonProgress.push(entry);
    }

    if (typeof timestamp === "number") entry.lastTimestamp = Math.floor(timestamp);
    if (typeof completed === "boolean") entry.completed = completed;

    const total = progress.lessonProgress.length;
    const done = progress.lessonProgress.filter((lp) => lp.completed).length;
    progress.completionPercent = total ? Math.round((done / total) * 100) : 0;

    await progress.save();
    res.json(progress);
  } catch (err) {
    res.status(500).json({ message: "Failed to update progress", error: err.message });
  }
});

// POST /api/progress/:courseId/notes - add timestamped note
router.post("/:courseId/notes", protect, async (req, res) => {
  try {
    const { lessonId, timestamp = 0, text } = req.body;
    if (!text || !lessonId) {
      return res.status(400).json({ message: "Note text and lessonId are required" });
    }

    const progress = await Progress.findOne({ user: req.user.id, course: req.params.courseId });
    if (!progress) return res.status(404).json({ message: "Not enrolled in this course" });

    progress.notes.push({
      lessonId,
      timestamp: Math.floor(timestamp),
      text,
      createdAt: new Date(),
    });

    await progress.save();
    res.status(201).json(progress);
  } catch (err) {
    res.status(500).json({ message: "Failed to save note", error: err.message });
  }
});

// DELETE /api/progress/:courseId/notes/:noteId - remove note
router.delete("/:courseId/notes/:noteId", protect, async (req, res) => {
  try {
    const progress = await Progress.findOne({ user: req.user.id, course: req.params.courseId });
    if (!progress) return res.status(404).json({ message: "Not enrolled in this course" });

    progress.notes = progress.notes.filter((n) => String(n._id) !== req.params.noteId);
    await progress.save();
    res.json(progress);
  } catch (err) {
    res.status(500).json({ message: "Failed to delete note", error: err.message });
  }
});

// POST /api/progress/:courseId/quiz - submit quiz answers
router.post("/:courseId/quiz", protect, async (req, res) => {
  try {
    const { answers } = req.body; // { questionIndex: selectedOptionIndex }
    const course = await Course.findById(req.params.courseId);
    if (!course) return res.status(404).json({ message: "Course not found" });

    const progress = await Progress.findOne({ user: req.user.id, course: req.params.courseId });
    if (!progress) return res.status(404).json({ message: "Not enrolled in this course" });

    let correctCount = 0;
    const totalQuestions = course.quiz.length;

    course.quiz.forEach((q, idx) => {
      if (answers && answers[idx] === q.correctAnswer) {
        correctCount += 1;
      }
    });

    const passed = totalQuestions > 0 ? (correctCount / totalQuestions) >= 0.7 : true;
    progress.quizScore = {
      passed,
      score: correctCount,
      totalQuestions,
      completedAt: new Date(),
    };

    await progress.save();
    res.json({
      passed,
      score: correctCount,
      totalQuestions,
      percentage: totalQuestions ? Math.round((correctCount / totalQuestions) * 100) : 100,
      progress,
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to submit quiz", error: err.message });
  }
});

// POST /api/progress/:courseId/certificate - issue verified certificate
router.post("/:courseId/certificate", protect, async (req, res) => {
  try {
    const progress = await Progress.findOne({ user: req.user.id, course: req.params.courseId });
    if (!progress) return res.status(404).json({ message: "Not enrolled in this course" });

    if (progress.completionPercent < 100) {
      return res.status(400).json({ message: "Course must be 100% completed to claim certificate" });
    }

    const course = await Course.findById(req.params.courseId);
    const user = await User.findById(req.user.id);

    if (!progress.certificate || !progress.certificate.certificateId) {
      const uniqueCode = "CERT-" + crypto.randomBytes(4).toString("hex").toUpperCase();
      progress.certificate = {
        certificateId: uniqueCode,
        issuedAt: new Date(),
        studentName: user.name,
        courseTitle: course.title,
      };
      await progress.save();
    }

    res.json(progress.certificate);
  } catch (err) {
    res.status(500).json({ message: "Failed to issue certificate", error: err.message });
  }
});

module.exports = router;
