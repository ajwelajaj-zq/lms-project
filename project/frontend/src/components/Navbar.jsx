import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="bg-slate-900 text-white shadow">
      <div className="max-w-6xl mx-auto px-4 flex items-center justify-between h-14">
        {/* Brand */}
        <Link to="/" className="font-bold text-base flex items-center gap-2">
          <span>📚 Online LMS Portal</span>
        </Link>

        {/* Links */}
        <div className="flex items-center gap-4 text-xs font-medium">
          <Link to="/" className="hover:text-blue-300">
            Courses
          </Link>

          {user && (
            <Link to="/dashboard" className="hover:text-blue-300">
              My Learning
            </Link>
          )}

          {(user?.role === "instructor" || user?.role === "admin") && (
            <Link to="/instructor" className="hover:text-blue-300">
              Instructor Dashboard
            </Link>
          )}

          {user?.role === "admin" && (
            <Link to="/admin" className="hover:text-blue-300">
              Admin Panel
            </Link>
          )}

          {user ? (
            <div className="flex items-center gap-3 ml-2 border-l border-slate-700 pl-3">
              <span className="text-slate-300">
                Hi, <b>{user.name}</b> ({user.role})
              </span>
              <button
                onClick={() => {
                  logout();
                  navigate("/login");
                }}
                className="bg-red-600 hover:bg-red-700 text-white px-2.5 py-1 rounded"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 ml-2">
              <Link to="/login" className="hover:text-blue-300">
                Login
              </Link>
              <Link
                to="/register"
                className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
