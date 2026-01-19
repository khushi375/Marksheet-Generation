export const helmetOptions = {
  crossOriginResourcePolicy: { policy: "cross-origin" },
  contentSecurityPolicy: false,
};

export const getCorsOptions = (allowedOrigins) => ({
  origin: (origin, callback) => {
    // Allow Postman, curl, server-side calls
    if (!origin) return callback(null, true);

    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  allowedHeaders: ["Content-Type", "Authorization"],
});

export const rateLimitOptions = {
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: {
    status: false,
    message: "Too many requests from this IP, please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false,
};

export const authLimitOptions = {
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 login attempts per windowMs
  message: {
    status: false,
    message: "Too many authentication attempts, please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
};

export const healthCheckController = (req, res) => {
  res.json({
    status: true,
    message: "RMS Server is running...",
    timestamp: new Date().toISOString(),
  });
};

export const errorCheckController = (err, req, res, next) => {
  console.error("Error:", err);

  // CORS errors
  if (err.message === "Not allowed by CORS") {
    return res.status(403).json({
      status: false,
      message: "CORS policy violation",
    });
  }

  // Default error response
  res.status(err.status || 500).json({
    status: false,
    message: err.message || "Internal server error",
  });
};

export const pageNotFoundController = (req, res) => {
  res.status(404).json({
    status: false,
    message: "Route not found",
    path: req.originalUrl,
  });
};
