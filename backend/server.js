require("dotenv").config();

const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

const connectDB = require("./config/db");

/* ── Routes ─────────────────────────────────── */
const authRoutes = require("./routes/authRoutes");
const healthRoutes = require("./routes/healthRoutes");
const reportRoutes = require("./routes/reportRoutes");
const goalRoutes = require("./routes/goalRoutes");
const workoutRoutes = require("./routes/workoutRoutes");
const adminRoutes = require("./routes/adminRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

/* ── App & HTTP server ──────────────────────── */
const app = express();
const server = http.createServer(app);

/* ── Socket.io setup ────────────────────────── */
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

// Make io accessible in controllers if needed
app.set("io", io);

io.on("connection", (socket) => {
  console.log(`[Socket.io] Client connected: ${socket.id}`);

  // Join personal room by userId for targeted notifications
  socket.on("join", (userId) => {
    socket.join(userId);
    console.log(`[Socket.io] User ${userId} joined their room`);
  });

  // Water reminder ping
  socket.on("water-reminder", (userId) => {
    io.to(userId).emit("notification", {
      title: "💧 Hydration Reminder",
      message: "Time to drink some water! Stay hydrated.",
      type: "reminder",
    });
  });

  socket.on("disconnect", () => {
    console.log(`[Socket.io] Client disconnected: ${socket.id}`);
  });
});

/* ── Database ───────────────────────────────── */
connectDB();

/* ── Middleware ─────────────────────────────── */
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static("uploads"));

/* ── API Routes ─────────────────────────────── */
app.use("/api/auth", authRoutes);
app.use("/api/health", healthRoutes);
app.use("/api/report", reportRoutes);
app.use("/api/goals", goalRoutes);
app.use("/api/workouts", workoutRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/notifications", notificationRoutes);

/* ── Health check ───────────────────────────── */
app.get("/", (req, res) => {
  res.json({
    message: "Smart Health Tracker API v2.0 Running",
    status: "ok",
    features: ["auth", "health", "goals", "workouts", "admin", "notifications", "socket.io"],
  });
});

/* ── 404 handler ────────────────────────────── */
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

/* ── Global error handler ───────────────────── */
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ message: "Internal server error" });
});

/* ── Start server ───────────────────────────── */
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
  console.log(`🔌 Socket.io ready`);
});