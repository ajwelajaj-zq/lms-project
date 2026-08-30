import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import DemoQuickSwitch from "../components/DemoQuickSwitch";
import { DEFAULT_COURSES } from "../api/defaultData";

export default function CourseCatalog() {
  const [courses, setCourses] = useState(DEFAULT_COURSES);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(false);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/courses", {
        params: {
          search: search || undefined,
          category: category === "All" ? undefined : category,
        },
      });
      if (Array.isArray(data) && data.length > 0) {
        setCourses(data);
      }
    } catch (err) {
      console.warn("API unavailable, using local default courses:", err.message);
      // Filter default courses locally
      let filtered = [...DEFAULT_COURSES];
      if (category !== "All") {
        filtered = filtered.filter((c) => c.category.toLowerCase() === category.toLowerCase());
      }
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        filtered = filtered.filter((c) => c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q));
      }
      setCourses(filtered);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, [category]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchCourses();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Course Catalog</h1>
      <p className="text-xs text-gray-600 mb-2">Browse and enroll in available online courses.</p>

      <DemoQuickSwitch />

      <form onSubmit={handleSearch} className="flex flex-wrap gap-2 my-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search course title..."
          className="border border-gray-300 rounded px-3 py-1.5 text-xs flex-1 min-w-[200px] focus:outline-none focus:border-blue-500 bg-white"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="border border-gray-300 rounded px-3 py-1.5 text-xs bg-white focus:outline-none"
        >
          <option value="All">All Categories</option>
          <option value="Web Development">Web Development</option>
          <option value="Backend Development">Backend Development</option>
          <option value="Programming">Programming</option>
          <option value="Databases">Databases</option>
        </select>
        <button
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-4 py-1.5 rounded font-medium"
        >
          Search
        </button>
      </form>

      {loading ? (
        <p className="text-xs text-gray-500 py-6">Loading courses...</p>
      ) : courses.length === 0 ? (
        <p className="text-xs text-gray-500 py-6">No courses found matching your criteria.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {courses.map((course) => (
            <div
              key={course._id}
              className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm flex flex-col justify-between"
            >
              <div>
                <img
                  src={
                    course.thumbnail ||
                    "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80"
                  }
                  alt={course.title}
                  className="w-full h-40 object-cover"
                />
                <div className="p-3.5 space-y-1.5">
                  <span className="text-[10px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                    {course.category}
                  </span>
                  <h3 className="font-bold text-sm text-gray-900 line-clamp-1">{course.title}</h3>
                  <p className="text-xs text-gray-600 line-clamp-2">{course.description}</p>
                  <p className="text-[11px] text-gray-500">
                    Instructor: <b>{course.instructor?.name || "Instructor"}</b>
                  </p>
                </div>
              </div>

              <div className="p-3.5 pt-0 border-t border-gray-100 mt-2 flex items-center justify-between">
                <span className="font-bold text-sm text-gray-900">
                  {course.price > 0 ? `₹${course.price}` : "Free"}
                </span>
                <Link
                  to={`/courses/${course._id}`}
                  className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-3 py-1.5 rounded"
                >
                  View Course
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
