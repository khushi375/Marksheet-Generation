import { useEffect, useState } from "react";
import {
  getAllAdminsService,
  updateAdminService,
  deleteAdminService,
} from "../../utils/admin.service";
import Button from "../../components/ui/Button";
import Spinner from "../../components/ui/Spinner";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import { Edit, Trash2, Eye, EyeOff, Crown } from "lucide-react";

const ManageAdminsPage = () => {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [editingAdmin, setEditingAdmin] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    isSuperAdmin: false,
  });

  useEffect(() => {
    fetchAdmins();
  }, []);

  const fetchAdmins = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await getAllAdminsService();
      if (res?.status) setAdmins(res.data || []);
      else setError("Failed to load admins");
    } catch (err) {
      setError(err.message || "Failed to load admins");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (admin) => {
    setEditingAdmin(admin);
    setFormData({
      name: admin.name,
      email: admin.email,
      password: "",
      isSuperAdmin: admin.isSuperAdmin || false,
    });
    setShowPassword(false);
  };

  const handleUpdate = async () => {
    if (!formData.name || !formData.email) {
      setError("Name and email are required");
      return;
    }

    try {
      setLoading(true);
      await updateAdminService(editingAdmin._id, formData);
      setEditingAdmin(null);
      setFormData({
        name: "",
        email: "",
        password: "",
        isSuperAdmin: false,
      });
      fetchAdmins();
    } catch (err) {
      setError(err.message || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      setLoading(true);
      await deleteAdminService(deleteConfirm._id);
      setDeleteConfirm(null);
      fetchAdmins();
    } catch (err) {
      setError(err.message || "Delete failed");
    } finally {
      setLoading(false);
    }
  };

  /* =========================
     ROLE BADGE
  ========================= */
  const RoleBadge = ({ admin }) => {
    if (admin.isMasterAdmin) {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-800">
          <Crown size={14} /> Master Admin
        </span>
      );
    }

    if (admin.isSuperAdmin) {
      return (
        <span className="px-3 py-1 text-xs font-semibold rounded-full bg-indigo-100 text-indigo-700">
          Super Admin
        </span>
      );
    }

    return (
      <span className="px-3 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-700">
        Admin
      </span>
    );
  };

  return (
    <section className="relative w-full h-full space-y-4">
      {/* HEADER */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-xl p-4 sm:p-6 text-white shadow-lg">
        <h2 className="text-lg sm:text-2xl font-bold flex items-center gap-2">
          ⚙️ Manage Admins
        </h2>
        <p className="text-blue-100 mt-1 text-sm">
          View, edit or remove admin accounts
        </p>
      </div>

      {/* ERROR */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-2 text-sm rounded">
          {error}
        </div>
      )}

      {/* TABLE */}
      <div className="bg-white rounded-xl p-2 shadow border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead className="bg-gray-100">
              <tr>
                <th className="border px-4 py-2 text-left">Name</th>
                <th className="border px-4 py-2 text-left hidden sm:table-cell">
                  Email
                </th>
                <th className="border px-4 py-2 text-left">Role</th>
                <th className="border px-4 py-2 text-left">Created</th>
                <th className="border px-4 py-2 text-center">Actions</th>
              </tr>
            </thead>

            <tbody>
              {admins.map((admin) => {
                return (
                  <tr
                    key={admin._id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="border px-4 py-2 font-medium">
                      {admin.name}
                    </td>

                    <td className="border px-4 py-2 hidden sm:table-cell">
                      {admin.email}
                    </td>

                    <td className="border px-4 py-2">
                      <RoleBadge admin={admin} />
                    </td>

                    <td className="border px-4 py-2">
                      {new Date(admin.createdAt).toLocaleDateString()}
                    </td>

                    <td className="border px-4 py-2 text-center">
                      {
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() => handleEdit(admin)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                          >
                            <Edit size={16} />
                          </button>

                          <button
                            onClick={() => setDeleteConfirm(admin)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      }
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {loading && (
            <div className="py-6 flex justify-center">
              <Spinner />
            </div>
          )}
        </div>
      </div>

      {/* EDIT MODAL */}
      {editingAdmin && (
        <div className="absolute inset-0 z-40 flex items-center justify-center p-3">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setEditingAdmin(null)}
          />

          <div className="relative bg-white rounded-xl shadow-xl w-full max-w-md p-5">
            <h3 className="font-bold text-lg mb-4">Edit Admin</h3>

            <div className="space-y-3">
              <input
                className="input w-full"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="Name"
              />

              <input
                className="input w-full"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                placeholder="Email"
              />

              {/* PASSWORD */}
              <div className="relative">
                <input
                  className="input w-full pr-12"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  placeholder="New password (optional)"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-indigo-600"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>

              {/* SUPER ADMIN TOGGLE (MASTER ONLY) */}
              {
                <div className="flex items-center justify-between border rounded-lg px-3 py-2">
                  <div>
                    <p className="font-medium text-sm">Super Admin</p>
                    <p className="text-xs text-gray-500">
                      Enable or disable super admin privileges
                    </p>
                  </div>

                  <input
                    type="checkbox"
                    checked={formData.isSuperAdmin}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        isSuperAdmin: e.target.checked,
                      })
                    }
                  />
                </div>
              }
            </div>

            <div className="flex gap-3 mt-5">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setEditingAdmin(null)}
              >
                Cancel
              </Button>
              <Button
                className="flex-1"
                onClick={handleUpdate}
                loading={loading}
              >
                Update
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRM */}
      <ConfirmDialog
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleDelete}
        title="Delete Admin"
        message="Are you sure you want to delete this admin?"
        details={
          deleteConfirm
            ? {
                Name: deleteConfirm.name,
                Email: deleteConfirm.email,
              }
            : null
        }
        confirmText="Delete"
        variant="danger"
      />
    </section>
  );
};

export default ManageAdminsPage;
