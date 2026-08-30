import { useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import DemoQuickSwitch from "../components/DemoQuickSwitch";

export default function AdminPanel() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/admin/users");
      setUsers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleChangeRole = async (userId, role) => {
    try {
      await api.put(`/admin/users/${userId}/role`, { role });
      loadUsers();
    } catch (err) {
      alert("Failed to update role");
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!confirm("Are you sure you want to delete this user?")) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      loadUsers();
    } catch (err) {
      alert("Failed to delete user");
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Admin Panel</h1>
        <p className="text-xs text-gray-600">Manage all registered platform users and their roles.</p>
      </div>

      <DemoQuickSwitch />

      <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm space-y-3">
        <h2 className="text-sm font-bold text-gray-900 border-b border-gray-100 pb-2">
          👥 Registered Users List ({users.length})
        </h2>

        {loading ? (
          <p className="text-xs text-gray-500">Loading users...</p>
        ) : (
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left">
              <thead className="bg-gray-50 text-gray-600 uppercase font-semibold text-[10px]">
                <tr>
                  <th className="p-2.5">Name</th>
                  <th className="p-2.5">Email</th>
                  <th className="p-2.5">Role</th>
                  <th className="p-2.5">Enrolled Courses</th>
                  <th className="p-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((u) => (
                  <tr key={u._id}>
                    <td className="p-2.5 font-semibold text-gray-900">{u.name}</td>
                    <td className="p-2.5 text-gray-500 font-mono text-[11px]">{u.email}</td>
                    <td className="p-2.5">
                      <select
                        value={u.role}
                        onChange={(e) => handleChangeRole(u._id, e.target.value)}
                        className="border border-gray-300 rounded px-2 py-0.5 text-xs bg-white focus:outline-none"
                      >
                        <option value="student">student</option>
                        <option value="instructor">instructor</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="p-2.5 text-gray-600">
                      {u.enrolledCourses?.length || 0} courses
                    </td>
                    <td className="p-2.5 text-right">
                      {String(u._id) !== user?._id && (
                        <button
                          onClick={() => handleDeleteUser(u._id)}
                          className="text-red-600 hover:underline"
                        >
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
