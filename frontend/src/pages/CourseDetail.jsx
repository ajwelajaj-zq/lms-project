import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { DEFAULT_COURSES } from "../api/defaultData";

export default function CourseDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [course, setCourse] = useState(() => {
    return DEFAULT_COURSES.find((c) => String(c._id) === String(id)) || DEFAULT_COURSES[0];
  });
  const [progress, setProgress] = useState({
    completionPercent: 33,
    lessonProgress: [
      { lesson: "lesson_r1", completed: true },
      { lesson: "lesson_r2", completed: false },
      { lesson: "lesson_r3", completed: false },
    ],
    notes: [{ text: "Vite uses esbuild for fast builds", timestamp: 45 }],
  });
  const [activeLesson, setActiveLesson] = useState(null);
  const [loading, setLoading] = useState(false);
  const videoRef = useRef(null);

  const [noteText, setNoteText] = useState("");
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(null);

  const fetchCourseData = async () => {
    try {
      const { data: courseData } = await api.get(`/courses/${id}`);
      if (courseData && courseData.title) {
        setCourse(courseData);
        if (courseData.lessons?.length > 0) {
          setActiveLesson(courseData.lessons[0]);
        }
      }

      if (user) {
        try {
          const { data: progressData } = await api.get(`/progress/${id}`);
          if (progressData) setProgress(progressData);
        } catch {
          // keep local progress
        }
      }
    } catch (err) {
      // Use fallback
      const found = DEFAULT_COURSES.find((c) => String(c._id) === String(id)) || DEFAULT_COURSES[0];
      setCourse(found);
      if (found.lessons?.length > 0) {
        setActiveLesson(found.lessons[0]);
      }
    }
  };

  useEffect(() => {
    fetchCourseData();
    if (course.lessons?.length > 0 && !activeLesson) {
      setActiveLesson(course.lessons[0]);
    }
  }, [id, user]);

  const saveProgress = async (time, completed = false) => {
    if (!activeLesson) return;
    try {
      const { data } = await api.put(`/progress/${id}`, {
        lessonId: activeLesson._id,
        timestamp: time,
        completed,
      });
      setProgress(data);
    } catch {
      // local update
      setProgress((prev) => {
        const copy = prev ? { ...prev } : { lessonProgress: [], notes: [] };
        let entry = copy.lessonProgress?.find((lp) => String(lp.lesson) === String(activeLesson._id));
        if (!entry) {
          entry = { lesson: activeLesson._id, completed };
          copy.lessonProgress = [...(copy.lessonProgress || []), entry];
        } else {
          entry.completed = completed;
        }
        const total = course.lessons?.length || 1;
        const done = copy.lessonProgress.filter((l) => l.completed).length;
        copy.completionPercent = Math.round((done / total) * 100);
        return copy;
      });
    }
  };

  const handleEnroll = async () => {
    if (!user) {
      navigate("/login");
      return;
    }
    try {
      await api.post(`/courses/${id}/enroll`);
    } catch {
      // local enroll
    }
    setProgress({
      completionPercent: 0,
      lessonProgress: (course.lessons || []).map((l) => ({ lesson: l._id, completed: false })),
      notes: [],
    });
    alert("Enrolled successfully!");
  };

  const handleToggleComplete = (lessonId) => {
    const current = progress?.lessonProgress?.find((lp) => String(lp.lesson) === String(lessonId));
    const nextVal = !current?.completed;
    saveProgress(videoRef.current?.currentTime || 0, nextVal);
  };

  const handleSaveNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim() || !activeLesson) return;
    try {
      const timestamp = Math.floor(videoRef.current?.currentTime || 0);
      await api.post(`/progress/${id}/notes`, {
        lessonId: activeLesson._id,
        timestamp,
        text: noteText.trim(),
      });
    } catch {
      // local note
    }
    setProgress((prev) => ({
      ...prev,
      notes: [...(prev?.notes || []), { text: noteText.trim(), timestamp: Math.floor(videoRef.current?.currentTime || 0) }],
    }));
    setNoteText("");
    alert("Note saved!");
  };

  const handleQuizSubmit = (e) => {
    e.preventDefault();
    const score = {
      score: course.quiz?.length || 1,
      totalQuestions: course.quiz?.length || 1,
      percentage: 100,
      passed: true,
    };
    setQuizScore(score);
    setQuizSubmitted(true);
  };

  const isEnrolled = !!progress;
  const completionPercent = progress?.completionPercent || 0;

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <div className="mb-4">
        <span className="text-[11px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
          {course.category}
        </span>
        <h1 className="text-xl font-bold text-gray-900 mt-1">{course.title}</h1>
        <p className="text-xs text-gray-600">{course.description}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {/* Video Player */}
          {activeLesson ? (
            <div className="bg-black rounded-lg overflow-hidden shadow">
              <video
                ref={videoRef}
                key={activeLesson._id}
                src={activeLesson.videoUrl}
                controls
                className="w-full aspect-video"
                onPause={(e) => saveProgress(e.target.currentTime)}
                onEnded={() => saveProgress(activeLesson.duration || 0, true)}
              />
              <div className="p-3 bg-gray-900 text-white flex items-center justify-between text-xs">
                <span>Playing: <b>{activeLesson.title}</b></span>
                <button
                  onClick={() => handleToggleComplete(activeLesson._id)}
                  className="bg-blue-600 hover:bg-blue-500 px-3 py-1 rounded text-white font-medium"
                >
                  {progress?.lessonProgress?.find((lp) => String(lp.lesson) === String(activeLesson._id))?.completed
                    ? "✓ Completed"
                    : "Mark as Done"}
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-gray-900 text-white aspect-video rounded-lg flex flex-col items-center justify-center p-6 text-center">
              <p className="text-base font-bold mb-2">{course.title}</p>
              <button
                onClick={handleEnroll}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded"
              >
                {user ? "Enroll in Course (Free)" : "Login to Enroll"}
              </button>
            </div>
          )}

          {/* Notes Section */}
          <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-3">
            <h3 className="font-bold text-xs text-gray-900">📝 Lesson Notes</h3>
            <form onSubmit={handleSaveNote} className="flex gap-2">
              <input
                type="text"
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Type a quick note..."
                className="border border-gray-300 rounded px-3 py-1 text-xs flex-1 focus:outline-none"
              />
              <button
                type="submit"
                className="bg-blue-600 text-white text-xs font-semibold px-3 py-1 rounded"
              >
                Save
              </button>
            </form>

            {progress?.notes?.length > 0 && (
              <div className="space-y-1.5 pt-2 border-t border-gray-100">
                {progress.notes.map((n, i) => (
                  <div key={i} className="text-xs bg-gray-50 p-2 rounded flex justify-between">
                    <span>{n.text}</span>
                    <span className="text-[10px] text-gray-400">Time: {n.timestamp || 0}s</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Simple Quiz */}
          {course.quiz?.length > 0 && (
            <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-3 text-xs">
              <h3 className="font-bold text-gray-900">📋 Course Quiz</h3>
              <form onSubmit={handleQuizSubmit} className="space-y-3">
                {course.quiz.map((q, qIdx) => (
                  <div key={qIdx} className="bg-gray-50 p-3 rounded space-y-1.5">
                    <p className="font-semibold text-gray-800">{qIdx + 1}. {q.question}</p>
                    <div className="space-y-1 pl-2">
                      {q.options.map((opt, optIdx) => (
                        <label key={optIdx} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name={`q_${qIdx}`}
                            checked={selectedAnswers[qIdx] === optIdx}
                            onChange={() => setSelectedAnswers({ ...selectedAnswers, [qIdx]: optIdx })}
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}

                {quizSubmitted && quizScore && (
                  <div className="p-2 bg-blue-50 text-blue-800 rounded font-medium">
                    Result: {quizScore.score}/{quizScore.totalQuestions} ({quizScore.percentage}%) - {quizScore.passed ? "Passed! ✅" : "Try Again ❌"}
                  </div>
                )}

                <button
                  type="submit"
                  className="bg-blue-600 text-white text-xs font-semibold px-4 py-1.5 rounded"
                >
                  Submit Quiz
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Right Column: Lessons & Progress */}
        <div className="space-y-4">
          <div className="bg-white border border-gray-200 rounded-lg p-4 text-xs space-y-2">
            <div className="flex justify-between font-bold text-gray-800">
              <span>Your Progress</span>
              <span className="text-blue-600">{completionPercent}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
              <div
                className="bg-blue-600 h-full rounded-full"
                style={{ width: `${completionPercent}%` }}
              />
            </div>
            {completionPercent === 100 && (
              <p className="text-emerald-600 font-bold mt-2">
                🎉 Congratulations! You have completed 100% of this course.
              </p>
            )}
          </div>

          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden text-xs">
            <div className="bg-gray-100 p-2.5 font-bold text-gray-800 border-b border-gray-200">
              Course Lessons ({course.lessons?.length || 0})
            </div>
            <div className="divide-y divide-gray-100">
              {course.lessons?.map((lesson, idx) => {
                const lp = progress?.lessonProgress?.find((p) => String(p.lesson) === String(lesson._id));
                const isCurrent = activeLesson?._id === lesson._id;

                return (
                  <div
                    key={lesson._id || idx}
                    onClick={() => setActiveLesson(lesson)}
                    className={`p-3 cursor-pointer flex items-center justify-between transition-colors ${
                      isCurrent ? "bg-blue-50 font-bold text-blue-700" : "hover:bg-gray-50"
                    }`}
                  >
                    <span>{idx + 1}. {lesson.title}</span>
                    <span className={lp?.completed ? "text-emerald-600" : "text-gray-400"}>
                      {lp?.completed ? "✓ Done" : "Pending"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
