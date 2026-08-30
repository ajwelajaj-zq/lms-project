import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function DemoQuickSwitch() {
  const { user, demoLogin, loading } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (role) => {
    try {
      await demoLogin(role);
      if (role === "admin") navigate("/admin");
      else if (role === "instructor") navigate("/instructor");
      else navigate("/dashboard");
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="bg-blue-50 border border-blue-200 rounded p-3 text-xs text-blue-900 flex flex-wrap items-center justify-between gap-2 my-3">
      <div>
        <span className="font-bold">Test Logins (1-Click):</span> Click to test as Student, Instructor, or Admin
      </div>
      <div className="flex gap-2">
        <button
          onClick={() => handleLogin("student")}
          disabled={loading}
          className="bg-white border border-blue-300 hover:bg-blue-100 text-blue-800 px-2.5 py-1 rounded font-medium"
        >
          Student
        </button>
        <button
          onClick={() => handleLogin("instructor")}
          disabled={loading}
          className="bg-white border border-blue-300 hover:bg-blue-100 text-blue-800 px-2.5 py-1 rounded font-medium"
        >
          Instructor
        </button>
        <button
          onClick={() => handleLogin("admin")}
          disabled={loading}
          className="bg-white border border-blue-300 hover:bg-blue-100 text-blue-800 px-2.5 py-1 rounded font-medium"
        >
          Admin
        </button>
      </div>
    </div>
  );
}
