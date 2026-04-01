const express = require("express");
const app = express();
const { req_logger } = require("@config/logger");
const cors = require("cors");
const globalErrorMiddleware = require("./api/v1/middleware/globalError.middleware");
const cookieParser = require("cookie-parser");
const rootRoute = require("./api/v1/root.route");
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(cookieParser());
app.use(express.json({ limit: "100mb" }));
app.use(req_logger);
app.use("/api/v1",rootRoute);
app.use(globalErrorMiddleware);

module.exports = app;
