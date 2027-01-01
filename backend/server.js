require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const taskRoutes = require("./routes/taskRoutes");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

const app = express();
const allowedOrigin = process.env.CLIENT_URL;
app.use(cors({ origin: allowedOrigin ? [allowedOrigin, "http://localhost:5173", "http://127.0.0.1:5173"] : true }));
app.use(express.json());
app.get("/", (req, res) => res.json({ message: "Taskflow API is running" }));
app.get("/api/health", (req, res) => res.json({ status: "ok", database: mongoose.connection.readyState === 1 ? "connected" : "disconnected" }));
app.use("/api/tasks", taskRoutes);
app.use(notFound);
app.use(errorHandler);

async function startServer() {
  await connectDB();
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`Server running on port ${port}`));
}

if (require.main === module) startServer().catch((error) => { console.error(error.message); process.exit(1); });
module.exports = app;
