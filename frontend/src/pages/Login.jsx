import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { GraduationCap, Briefcase, ShieldCheck, Lock, Mail, KeyRound } from "lucide-react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login, demoLogin, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const loggedUser = await login(email, password);
      if (loggedUser.role === "admin") navigate("/admin");
      else if (loggedUser.role === "instructor") navigate("/instructor");
      else navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid email or password");
    }
  };

  const handleDemoLogin = async (role) => {
    setError("");
    try {
      await demoLogin(role);
      if (role === "admin") navigate("/admin");
      else if (role === "instructor") navigate("/instructor");
      else navigate("/dashboard");
    } catch (err) {
      setError("Demo login failed. Please try again.");
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-1">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center mx-auto shadow-sm">
            <GraduationCap className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Login to Account</h1>
          <p className="text-xs text-slate-400">Enter your email and password to access the portal.</p>
        </div>

        {/* Demo Credentials Quick Fill */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5">
          <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
            <KeyRound className="w-3.5 h-3.5 text-indigo-400" />
            Quick Demo Login (For Evaluation)
          </span>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleDemoLogin("student")}
              disabled={loading}
              className="p-2 rounded-lg bg-slate-950 border border-slate-800 hover:border-indigo-500 text-xs font-medium text-slate-300 hover:text-white flex flex-col items-center gap-1 transition-colors"
            >
              <GraduationCap className="w-4 h-4 text-indigo-400" />
              <span>Student</span>
            </button>

            <button
              type="button"
              onClick={() => handleDemoLogin("instructor")}
              disabled={loading}
              className="p-2 rounded-lg bg-slate-950 border border-slate-800 hover:border-indigo-500 text-xs font-medium text-slate-300 hover:text-white flex flex-col items-center gap-1 transition-colors"
            >
              <Briefcase className="w-4 h-4 text-indigo-400" />
              <span>Instructor</span>
            </button>

            <button
              type="button"
              onClick={() => handleDemoLogin("admin")}
              disabled={loading}
              className="p-2 rounded-lg bg-slate-950 border border-slate-800 hover:border-indigo-500 text-xs font-medium text-slate-300 hover:text-white flex flex-col items-center gap-1 transition-colors"
            >
              <ShieldCheck className="w-4 h-4 text-indigo-400" />
              <span>Admin</span>
            </button>
          </div>
        </div>

        {/* Login Form */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Email</label>
              <div className="relative flex items-center">
                <Mail className="absolute left-3 w-4 h-4 text-slate-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@example.com"
                  className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Password</label>
              <div className="relative flex items-center">
                <Lock className="absolute left-3 w-4 h-4 text-slate-500" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            {error && (
              <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-colors disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <p className="text-xs text-slate-400 text-center mt-4">
            Don't have an account?{" "}
            <Link to="/register" className="text-indigo-400 hover:underline font-semibold">
              Register here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
