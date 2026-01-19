import axios from "axios";

// Auto-detect backend URL based on current hostname
// If accessing via IP (LAN), use the same IP for backend
// If localhost, use localhost
const getBackendUrl = () => {
  const hostname = window.location.hostname;
  const protocol = window.location.protocol;
  
  // If localhost, use localhost for backend
  if (hostname === "localhost" || hostname === "127.0.0.1") {
    return "http://localhost:3000/api/v1";
  }
  
  // Otherwise, use the same hostname (IP or domain) for backend
  // This works for LAN access - if frontend is on 192.168.1.100:5173,
  // backend will be accessed via 192.168.1.100:3000
  return `${protocol}//${hostname}:3000/api/v1`;
};

const BASE_URI = getBackendUrl();

const TOKEN_KEY = "rms_access_token";

const axiosInstance = axios.create({
  baseURL: BASE_URI,
  withCredentials: true,
});

/* ===============================
   REQUEST INTERCEPTOR
================================ */
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/* ===============================
   RESPONSE INTERCEPTOR (SMART)
================================ */
axiosInstance.interceptors.response.use(
  (response) => {
    const responseType = response.config.responseType;

    // ✅ Binary responses → return full response
    if (responseType === "blob" || responseType === "arraybuffer") {
      return response;
    }

    // ✅ Normal JSON responses
    return response.data;
  },
  (error) => {
    console.log("error from axios -> ", error);

    const err = {
      status: false,
      message:
        error?.response?.data?.message ||
        error.message ||
        "Something went wrong",
      code: error?.response?.status || 500,
      raw: error?.response?.data || null,
    };

    return Promise.reject(err);
  }
);

export default axiosInstance;
