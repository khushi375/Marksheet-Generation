import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { registerUser } from "../utils/admin.service";
import Button from "../components/ui/Button";
import OutputPopup from "../components/ui/OutputPopup";
function AdminRegister() {
  const currentUser = JSON.parse(localStorage.getItem("rms_user"));

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    isSuperAdmin: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [popup, setPopup] = useState({
    open: false,
    type: "success",
    message: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validate = () => {
    if (!form.name.trim()) return "Name is required";
    if (!form.email.trim()) return "Email is required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      return "Invalid email format";
    if (!form.password || form.password.length < 6)
      return "Password must be at least 6 characters";
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const error = validate();
    if (error) {
      setPopup({
        open: true,
        type: "error",
        message: error,
      });
      return;
    }

    try {
      setLoading(true);

      const res = await registerUser(form);

      if (res?.status) {
        setPopup({
          open: true,
          type: "success",
          message: "Admin registered successfully",
        });
        setForm({ name: "", email: "", password: "" });
        setShowPassword(false);
      } else {
        setPopup({
          open: true,
          type: "error",
          message: res?.message || "Registration failed",
        });
      }
    } catch (err) {
      setPopup({
        open: true,
        type: "error",
        message: err?.message || "Something went wrong",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="relative w-full px-2 sm:px-2 lg:px-0">
      {/* HEADER */}
      <div className="mx-auto mb-4">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-xl p-4 sm:p-6 text-white shadow-lg">
          <h2 className="text-lg sm:text-2xl font-bold flex items-center gap-2">
            👤 Register Admin
          </h2>
          <p className="text-blue-100 mt-1 text-sm">
            Create a new administrator account
          </p>
        </div>
      </div>

      {/* FORM */}
      <form
        onSubmit={handleSubmit}
        className="bg-white mt-4 rounded-xl shadow-lg border p-4 grid gap-4 "
      >
        <div>
          <label className="font-semibold text-sm mb-1 block">
            Full Name *
          </label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            className="input w-full"
            placeholder="Enter full name"
          />
        </div>

        <div>
          <label className="font-semibold text-sm mb-1 block">Email *</label>
          <input
            name="email"
            value={form.email}
            onChange={handleChange}
            className="input w-full"
            placeholder="admin@gtmc.edu.in"
          />
        </div>

        <div>
          <label className="font-semibold text-sm mb-1 block">Password *</label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              value={form.password}
              onChange={handleChange}
              className="input w-full pr-12"
              placeholder="Minimum 6 characters"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-indigo-600"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        {/* SUPER ADMIN TOGGLE (MASTER ONLY) */}

        {currentUser?.isMasterAdmin && (
          <div className="flex items-center justify-between border rounded-lg px-3 py-2">
            <label htmlFor="isSuperAdmin" className="cursor-pointer">
              <p className="font-medium text-sm">Super Admin</p>
              <p className="text-xs text-gray-500">
                Grant super admin privileges
              </p>
            </label>

            {/* TOGGLE */}
            <div className="relative">
              <input
                id="isSuperAdmin"
                type="checkbox"
                checked={form.isSuperAdmin}
                onChange={(e) =>
                  setForm({ ...form, isSuperAdmin: e.target.checked })
                }
                className="sr-only"
              />

              <div
                className={`w-10 h-5 rounded-full transition-colors ${
                  form.isSuperAdmin ? "bg-indigo-600" : "bg-gray-300"
                }`}
              />

              <div
                className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                  form.isSuperAdmin ? "translate-x-5" : ""
                }`}
              />
            </div>
          </div>
        )}

        <Button type="submit" loading={loading} className="w-full" size="lg">
          Register Admin
        </Button>
      </form>

      {/* POPUP */}
      <OutputPopup
        isOpen={popup.open}
        type={popup.type}
        message={popup.message}
        onClose={() => setPopup({ ...popup, open: false })}
      />
    </section>
  );
}

export default AdminRegister;
