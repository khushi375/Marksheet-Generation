import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import { loginUser } from "../utils/admin.service";
import { useAuth } from "../components/AuthProvider";

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    if (!email || !password) {
      setError("Enter email and password");
      return;
    }
    setLoading(true);
    setError("");

    try {
      const res = await loginUser(email, password);
      if (res.status && res.data?.token && res.data?.user) {
        login(res.data.token, res.data.user);
        navigate("/dashboard", { replace: true });
      } else {
        setError(res.message || "Login failed");
      }
    } catch (err) {
      setError(err.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center  bg-gray-100 px-3 sm:px-6">
      <div className="w-full  lg:flex shadow-lg overflow-hidden  rounded-3xl">
        {/* LEFT CLOUD SHAPE 3/5 */}

        {/* LEFT: College Photo Background 3/5 */}
        <div className="hidden lg:flex lg:w-3/5 relative overflow-hidden rounded-l-3xl">
          {/* Background image — use a campus photo from your assets */}
          <div
            className="absolute inset-0 bg-cover bg-center filter brightness-75"
            style={{
              backgroundImage: "url('./college-bg.jpg')", // replace with real image path
            }}
          ></div>

          {/* Cloud‑style soft white overlays */}
          <div className="absolute -top-24 -left-24 w-[220%] h-[100%] bg-white/20 rounded-full filter blur-3xl"></div>
          <div className="absolute -bottom-24 -right-24 w-[200%] h-[140%] bg-white/15 rounded-full filter blur-2xl"></div>

          {/* Centered text content */}
          {/* <div className="relative z-10 flex flex-col items-center justify-center text-white text-center px-8 py-12 space-y-4">
            <h1 className="text-4xl font-bold drop-shadow-lg">
              GTMC Result Portal
            </h1>
            <p className="text-lg drop-shadow-md">
              Gramin Technical & Management Campus
            </p>
            <p className="text-sm drop-shadow-md">Vishnupuri, Nanded</p>
            <p className="text-sm drop-shadow-md">
              Secure admin access to manage results
            </p>
          </div> */}
        </div>

        {/* RIGHT LOGIN FORM 2/5 */}
        <div className="w-full lg:w-2/5 bg-white rounded-r-3xl flex flex-col justify-center p-6">
          {/* Logo & Portal Text */}
          <div className="flex flex-col items-center mb-6">
            <div className="w-20 h-20 mb-3">
              <img
                src="./gtmc-logo.png"
                alt="GTMC Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <h2 className="text-xl font-bold text-gray-700">Admin Login</h2>
          </div>

          {/* Form */}
          <div className="space-y-4">
            {error && (
              <div className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded">
                {error}
              </div>
            )}

            <div>
              <label className="block mb-1 text-sm font-semibold text-gray-700">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                placeholder="admin@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border-2 border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              />
            </div>

            <div>
              <label className="block mb-1 text-sm font-semibold text-gray-700">
                Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPwd ? "text" : "password"}
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border-2 border-gray-300 rounded-lg px-3 py-2 pr-10 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((s) => !s)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              onClick={handleLogin}
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-60 text-white py-2 rounded-lg font-semibold shadow transition-all"
            >
              {loading ? "Logging in..." : "Login"}
            </button>

            <div className="text-center mt-2 text-sm">
              <Link
                to="/result"
                className="text-blue-600 hover:text-blue-700 hover:underline"
              >
                ← Back to Result Portal
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
