import dotenv from "dotenv";
import mongoose from "mongoose";
import app from "./app.js";
dotenv.config();
const port = process.env.PORT || 5000;
const mongoUri =
  `${process.env.MONGO_URI}` || "mongodb://127.0.0.1:27017/rms_db";
const allowedOrigins = `${process.env.ALLOWED_ORIGINS}`
  ? `${process.env.ALLOWED_ORIGINS}`.split(",").map((origin) => origin.trim())
  : [];

/* ---------- MongoDB Connection ---------- */
mongoose
  .connect(mongoUri)
  .then(() => {

    app.listen(port, "0.0.0.0", () => {
      console.log(`Server running on port ${port}`);
      console.log(
        `Accessible at: http://localhost:${port} and http://YOUR_IP:${port}`
      );
      console.log(
        `\nTo access from mobile: Find your IP with 'ipconfig' and use http://YOUR_IP:${port}`
      );
      console.log("allowed origins", allowedOrigins);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error);
  });
