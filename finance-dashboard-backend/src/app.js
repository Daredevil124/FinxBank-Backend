const express = require("express");
const cors = require("cors");
const app = express();

// Route files
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const financialRecordRoutes = require("./routes/financialRecordRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");

// Error handler middleware
const errorHandler = require("./middlewares/errorHandler");

app.use(cors());
app.use(express.json());

// Mount routers
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/financial-records", financialRecordRoutes);
app.use("/api/dashboard", dashboardRoutes);

// Error handler
app.use(errorHandler);

module.exports = app;
