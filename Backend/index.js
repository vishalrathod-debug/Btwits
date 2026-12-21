console.log("App starting...");
require('dotenv').config();
const express = require("express");
const cors = require('cors');

const dbConnection = require('./config/db');
const userRoutes = require("./Routes/userRoutes");
const postRoutes = require("./Routes/postRoutes");
const chatRoutes = require("./Routes/chatRoutes");

const app = express();

const allowedOrigins = (process.env.ALLOWED_ORIGINS ||
  "https://btwits.vercel.app,http://localhost:5173,http://127.0.0.1:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }

    callback(new Error("Origin is not allowed by CORS"));
  },
  credentials: true
}));

// middleware
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api/users", userRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/chat", chatRoutes);

app.use((error, _req, res, _next) => {
  if (
    error.code === "LIMIT_FILE_SIZE" ||
    error.code === "LIMIT_FILE_COUNT" ||
    error.message === "Only images and videos are allowed"
  ) {
    return res.status(400).json({ message: error.message });
  }

  console.error("Unhandled server error:", error);
  return res.status(error.status || 500).json({
    message: error.status === 403 ? "Origin is not allowed" : "Server error",
  });
});

// start server function

const PORT = process.env.PORT || 8000;

const startServer = async () => {
    try {
        await dbConnection();

        app.listen(PORT, () => {
            console.log("Server is running on:", PORT);
        });

    } catch (error) {
        console.log("Error occurred:", error);
        process.exit(1);
    }
};

startServer();