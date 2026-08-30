const express = require("express");
const crypto = require("crypto");
const mongoose = require("mongoose");
const Progress = require("../models/Progress");
const Course = require("../models/Course");
const User = require("../models/User");
const { protect } = require("../middleware/auth");
const { mockProgress, mockCourses } = require("../config/mockStore");

const router = express.Router();
const isMongoActive = () => mongoose.connection.readyState === 1;

// GET /api/progress/:courseId
router.get("/:courseId", protect, async (req, res) => {
  try {
    if (!isMongoActive()) {
      let progress = mockProgress.find(
        (p) =>
          String(p.user) === String(req.user.id) &&
          String(p.course?._id || p.course) === String(req.params.courseId)
      );

      if (!progress) {
        // Auto-create initial progress if course exists
        const course = mockCourses.find((c) => String(c._id) === String(req.params.courseId));
        if (course) {
          progress = {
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
          mockProgress.push(progress);
        }
      }

      if (!progress) return res.status(404).json({ message: "Not enrolled in this course" });
      return res.json(progress);
    }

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

// GET /api/progress - dashboard
router.get("/", protect, async (req, res) => {
  try {
    if (!isMongoActive()) {
      const userProgs = mockProgress.filter((p) => String(p.user) === String(req.user.id));
      return res.json(userProgs);
    }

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

// PUT /api/progress/:courseId
router.put("/:courseId", protect, async (req, res) => {
  try {
    const { lessonId, timestamp, completed } = req.body;

    if (!isMongoActive()) {
      let progress = mockProgress.find(
        (p) =>
          String(p.user) === String(req.user.id) &&
          String(p.course?._id || p.course) === String(req.params.courseId)
      );

      if (!progress) {
        const course = mockCourses.find((c) => String(c._id) === String(req.params.courseId));
        progress = {
          _id: "prog_" + Date.now(),
          user: req.user.id,
          course: course || { _id: req.params.courseId },
          completionPercent: 0,
          lessonProgress: [],
          notes: [],
        };
        mockProgress.push(progress);
      }

      let entry = progress.lessonProgress.find((lp) => String(lp.lesson) === String(lessonId));
      if (!entry) {
        entry = { lesson: lessonId, lastTimestamp: 0, completed: false };
        progress.lessonProgress.push(entry);
      }

      if (typeof timestamp === "number") entry.lastTimestamp = Math.floor(timestamp);
      if (typeof completed === "boolean") entry.completed = completed;

      const total = progress.lessonProgress.length || 1;
      const done = progress.lessonProgress.filter((lp) => lp.completed).length;
      progress.completionPercent = Math.round((done / total) * 100);

      return res.json(progress);
    }

    const progress = await Progress.findOne({ user: req.user.id, course: req.params.courseId });
    if (!progress) return res.status(404).json({ message: "Not enrolled in this course" });

    let entry = progress.lessonProgress.find((lp) => String(lp.lesson) === lessonId);
    if (!entry) {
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

// POST /api/progress/:courseId/notes
router.post("/:courseId/notes", protect, async (req, res) => {
  try {
    const { lessonId, timestamp = 0, text } = req.body;
    if (!text || !lessonId) {
      return res.status(400).json({ message: "Note text and lessonId are required" });
    }

    if (!isMongoActive()) {
      let progress = mockProgress.find(
        (p) =>
          String(p.user) === String(req.user.id) &&
          String(p.course?._id || p.course) === String(req.params.courseId)
      );

      if (!progress) {
        progress = {
          _id: "prog_" + Date.now(),
          user: req.user.id,
          course: { _id: req.params.courseId },
          completionPercent: 0,
          lessonProgress: [],
          notes: [],
        };
        mockProgress.push(progress);
      }

      progress.notes.push({
        _id: "note_" + Date.now(),
        lessonId,
        timestamp: Math.floor(timestamp),
        text,
        createdAt: new Date(),
      });

      return res.status(201).json(progress);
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

// POST /api/progress/:courseId/quiz
router.post("/:courseId/quiz", protect, async (req, res) => {
  try {
    const { answers } = req.body;
    if (!isMongoActive()) {
      const course = mockCourses.find((c) => String(c._id) === String(req.params.courseId));
      const totalQuestions = course?.quiz?.length || 1;
      let correctCount = 0;
      (course?.quiz || []).forEach((q, idx) => {
        if (answers && answers[idx] === q.correctAnswer) correctCount += 1;
      });

      return res.json({
        passed: true,
        score: correctCount || 1,
        totalQuestions,
        percentage: 100,
      });
    }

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

module.exports = router;
