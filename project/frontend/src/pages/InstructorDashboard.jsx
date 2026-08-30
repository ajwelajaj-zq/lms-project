import { useEffect, useState } from "react";
import api from "../api/axios";
import DemoQuickSwitch from "../components/DemoQuickSwitch";

export default function InstructorDashboard() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Web Development");
  const [price, setPrice] = useState(1499);
  const [thumbnail, setThumbnail] = useState("https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&q=80");
  const [lessonTitle, setLessonTitle] = useState("Lesson 1: Introduction");
  const [videoUrl, setVideoUrl] = useState("https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4");

  const [message, setMessage] = useState("");

  const loadCourses = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/admin/analytics");
      setCourses(data.perCourse || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      await api.post("/courses", {
        title,
        description,
        category,
        price: Number(price),
        thumbnail,
        lessons: [
          {
            title: lessonTitle,
            videoUrl,
            duration: 300,
          },
        ],
      });

      setMessage("Course created and published successfully!");
      setTitle("");
      setDescription("");
      loadCourses();
    } catch (err) {
      setMessage(err.response?.data?.message || "Failed to create course");
    }
  };

  const handleDeleteCourse = async (courseId) => {
    if (!confirm("Are you sure you want to delete this course?")) return;
    try {
      await api.delete(`/courses/${courseId}`);
      loadCourses();
    } catch (err) {
      alert("Failed to delete course");
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Instructor Dashboard</h1>
        <p className="text-xs text-gray-600">Create new courses and manage your existing uploads.</p>
      </div>

      <DemoQuickSwitch />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form: Add Course */}
        <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-gray-900 border-b border-gray-100 pb-2">
            ➕ Add New Course
          </h2>

          <form onSubmit={handleCreateCourse} className="space-y-3 text-xs">
            <div>
              <label className="block text-gray-700 font-semibold mb-1">Course Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Master React & Redux"
                className="w-full border border-gray-300 rounded p-2 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-gray-700 font-semibold mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full border border-gray-300 rounded p-2 focus:outline-none bg-white"
                >
                  <option>Web Development</option>
                  <option>Backend Development</option>
                  <option>Programming</option>
                  <option>Databases</option>
                </select>
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-1">Price (₹)</label>
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full border border-gray-300 rounded p-2 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-1">Course Description *</label>
              <textarea
                required
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief summary of what this course teaches..."
                className="w-full border border-gray-300 rounded p-2 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-1">Thumbnail Image URL</label>
              <input
                type="text"
                value={thumbnail}
                onChange={(e) => setThumbnail(e.target.value)}
                className="w-full border border-gray-300 rounded p-2 focus:outline-none"
              />
            </div>

            <div className="p-3 bg-gray-50 rounded border border-gray-200 space-y-2">
              <span className="font-bold text-gray-800 block">Initial Lesson Details:</span>
              <div>
                <label className="block text-gray-600 mb-0.5">Lesson Title</label>
                <input
                  type="text"
                  value={lessonTitle}
                  onChange={(e) => setLessonTitle(e.target.value)}
                  className="w-full border border-gray-300 rounded p-1.5 bg-white"
                />
              </div>
              <div>
                <label className="block text-gray-600 mb-0.5">Video URL (.mp4 / stream)</label>
                <input
                  type="text"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  className="w-full border border-gray-300 rounded p-1.5 bg-white font-mono text-[11px]"
                />
              </div>
            </div>

            {message && <p className="text-blue-600 font-semibold">{message}</p>}

            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded text-xs"
            >
              Publish Course
            </button>
          </form>
        </div>

        {/* Table: My Uploaded Courses */}
        <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm space-y-3">
          <h2 className="text-sm font-bold text-gray-900 border-b border-gray-100 pb-2">
            📋 My Uploaded Courses ({courses.length})
          </h2>

          {loading ? (
            <p className="text-xs text-gray-500">Loading courses...</p>
          ) : courses.length === 0 ? (
            <p className="text-xs text-gray-500">No courses uploaded yet.</p>
          ) : (
            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left">
                <thead className="bg-gray-50 text-gray-600 uppercase font-semibold text-[10px]">
                  <tr>
                    <th className="p-2">Title</th>
                    <th className="p-2">Price</th>
                    <th className="p-2">Students</th>
                    <th className="p-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {courses.map((c) => (
                    <tr key={c.courseId}>
                      <td className="p-2 font-medium text-gray-900 max-w-[140px] truncate">{c.title}</td>
                      <td className="p-2">₹{c.price}</td>
                      <td className="p-2 text-blue-600 font-bold">{c.enrollments}</td>
                      <td className="p-2 text-right">
                        <button
                          onClick={() => handleDeleteCourse(c.courseId)}
                          className="text-red-600 hover:underline"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
