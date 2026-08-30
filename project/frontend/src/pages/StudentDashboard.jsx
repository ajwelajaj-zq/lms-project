import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import DemoQuickSwitch from "../components/DemoQuickSwitch";

export default function StudentDashboard() {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/progress")
      .then(({ data }) => setEnrollments(data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-4">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Student Dashboard</h1>
        <p className="text-xs text-gray-600">
          Welcome, <b>{user?.name}</b>! Here are the courses you are currently enrolled in.
        </p>
      </div>

      {/* Demo Switch Box */}
      <DemoQuickSwitch />

      {/* Enrolled Courses */}
      <h2 className="text-base font-bold text-gray-800 pt-2">My Enrolled Courses ({enrollments.length})</h2>

      {loading ? (
        <p className="text-xs text-gray-500">Loading your courses...</p>
      ) : enrollments.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded p-6 text-center text-xs text-gray-500 space-y-2">
          <p>You have not enrolled in any courses yet.</p>
          <Link to="/" className="inline-block bg-blue-600 text-white font-medium px-3 py-1.5 rounded">
            Browse Course Catalog
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {enrollments.map((p) => {
            const course = p.course;
            if (!course) return null;

            return (
              <div
                key={p._id}
                className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm flex flex-col justify-between"
              >
                <div>
                  <img
                    src={
                      course.thumbnail ||
                      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80"
                    }
                    alt={course.title}
                    className="w-full h-36 object-cover"
                  />
                  <div className="p-3.5 space-y-2">
                    <span className="text-[10px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                      {course.category}
                    </span>
                    <h3 className="font-bold text-sm text-gray-900 line-clamp-1">{course.title}</h3>

                    {/* Progress Bar */}
                    <div className="space-y-1 pt-1">
                      <div className="flex justify-between text-[11px] text-gray-600">
                        <span>Progress</span>
                        <span className="font-bold text-blue-600">{p.completionPercent}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-blue-600 h-full rounded-full"
                          style={{ width: `${p.completionPercent}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-3.5 pt-0 mt-2">
                  <Link
                    to={`/courses/${course._id}`}
                    className="block text-center bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold py-1.5 rounded"
                  >
                    {p.completionPercent > 0 ? "Continue Course" : "Start Course"}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
