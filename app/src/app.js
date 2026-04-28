const crypto = require("node:crypto");
const express = require("express");
const config = require("./config");
const logger = require("./logger");
const runtimeState = require("./runtime-state");

const app = express();

app.disable("x-powered-by");
app.set("trust proxy", config.trustProxy);

app.use((request, response, next) => {
  const start = Date.now();
  const requestId = request.header("x-request-id") || crypto.randomUUID();

  request.requestId = requestId;
  response.setHeader("x-request-id", requestId);
  response.setHeader("x-content-type-options", "nosniff");
  response.setHeader("x-frame-options", "DENY");
  response.setHeader("referrer-policy", "no-referrer");
  response.setHeader("content-security-policy", "default-src 'none'; frame-ancestors 'none'");

  response.on("finish", () => {
    logger.info("request_completed", {
      requestId,
      method: request.method,
      path: request.originalUrl,
      statusCode: response.statusCode,
      durationMs: Date.now() - start
    });
  });

  next();
});

app.use(express.json());

app.get("/", (_request, response) => {
  response.status(200).json({
    name: config.serviceName,
    status: "ok",
    version: config.appVersion
  });
});

app.get("/health", (_request, response) => {
  const ready = !runtimeState.isShuttingDown();

  response.status(ready ? 200 : 503).json({
    status: ready ? "ok" : "degraded",
    ready,
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    environment: config.nodeEnv,
    version: config.appVersion
  });
});

app.get("/livez", (_request, response) => {
  response.status(200).json({ status: "ok" });
});

app.get("/readyz", (_request, response) => {
  const ready = !runtimeState.isShuttingDown();

  response.status(ready ? 200 : 503).json({
    status: ready ? "ok" : "shutting_down"
  });
});

app.use((request, response) => {
  response.status(404).json({
    error: "Not Found",
    message: `Route ${request.method} ${request.originalUrl} does not exist.`,
    requestId: request.requestId
  });
});

app.use((error, request, response, _next) => {
  const statusCode = error.statusCode || error.status || 500;
  const isClientError = statusCode >= 400 && statusCode < 500;

  logger.error("request_failed", {
    requestId: request.requestId,
    method: request.method,
    path: request.originalUrl,
    statusCode,
    error: error.message
  });

  response.status(statusCode).json({
    error: isClientError ? "Bad Request" : "Internal Server Error",
    message: isClientError ? error.message : "An unexpected error occurred.",
    requestId: request.requestId
  });
});

module.exports = app;
