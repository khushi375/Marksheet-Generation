import express from "express";
import cors from "cors";
import compression from "compression";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import * as config from "./utils/app.utils.js";
const app = express();

/* ---------- Security Middlewares ---------- */
app.use(helmet(config.helmetOptions));
// app.use(cors(config.getCorsOptions(envConfig.allowedOrigins)));
app.use(cors({ origin: true, credentials: true }));

/* ---------- Compression Middleware ---------- */
app.use(compression());

/* ---------- Body Parsing Middlewares ---------- */
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

/* ---------- Rate Limiting ---------- */
// General API rate limiter
app.use("/api/v1/", rateLimit(config.rateLimitOptions));
app.use("/api/v1/auth", rateLimit(config.authLimitOptions));

/*----------- Imports --------- */
import authRoutes from "./routes/auth.route.js";
import StudentRoutes from "./routes/student.route.js";
import AdminRoutes from "./routes/admin.route.js";
import ManageAdminRoutes from "./routes/manageAdmin.route.js";
import ProtectRoutes from "./utils/protect.util.js";

/* ---------- Routes ---------- */
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/results", StudentRoutes);
app.use("/api/v1/admin/results", ProtectRoutes, AdminRoutes);
app.use("/api/v1/admins", ProtectRoutes, ManageAdminRoutes);

/* ---------- Health Check Route ---------- */
app.get("/", config.healthCheckController);

/* ---------- Error Handling Middleware ---------- */
app.use(config.errorCheckController);

/* ---------- 404 Handler (must be last) ---------- */
app.use(config.pageNotFoundController);

export default app;
