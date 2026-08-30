const mongoose = require("mongoose");

const noteSchema = new mongoose.Schema({
  lessonId: { type: mongoose.Schema.Types.ObjectId, required: true },
  timestamp: { type: Number, default: 0 },
  text: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const lessonProgressSchema = new mongoose.Schema({
  lesson: { type: mongoose.Schema.Types.ObjectId, required: true },
  lastTimestamp: { type: Number, default: 0 }, // seconds into the video
  completed: { type: Boolean, default: false },
});

const progressSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
    lessonProgress: [lessonProgressSchema],
    completionPercent: { type: Number, default: 0 },
    notes: [noteSchema],
    quizScore: {
      passed: { type: Boolean, default: false },
      score: { type: Number, default: 0 },
      totalQuestions: { type: Number, default: 0 },
      completedAt: { type: Date },
    },
    certificate: {
      certificateId: { type: String },
      issuedAt: { type: Date },
      studentName: { type: String },
      courseTitle: { type: String },
    },
  },
  { timestamps: true }
);

progressSchema.index({ user: 1, course: 1 }, { unique: true });

module.exports = mongoose.model("Progress", progressSchema);
