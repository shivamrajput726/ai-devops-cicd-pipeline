const http = require("node:http");
const app = require("./app");
const config = require("./config");
const logger = require("./logger");
const runtimeState = require("./runtime-state");

const server = http.createServer(app);
let shuttingDown = false;

server.keepAliveTimeout = config.keepAliveTimeoutMs;
server.headersTimeout = config.headersTimeoutMs;
server.requestTimeout = config.requestTimeoutMs;

server.listen(config.port, () => {
  logger.info("server_started", {
    port: config.port,
    environment: config.nodeEnv
  });
});

server.on("error", (error) => {
  logger.error("server_error", { error: error.message });
  process.exit(1);
});

function shutdown(signal) {
  if (shuttingDown) {
    return;
  }

  shuttingDown = true;
  runtimeState.startShutdown();
  logger.info("shutdown_started", { signal });

  server.close(() => {
    logger.info("shutdown_completed");
    process.exit(0);
  });

  server.closeIdleConnections?.();

  setTimeout(() => {
    logger.error("shutdown_forced");
    server.closeAllConnections?.();
    process.exit(1);
  }, config.shutdownTimeoutMs).unref();
}

process.on("unhandledRejection", (reason) => {
  logger.error("unhandled_rejection", {
    reason: reason instanceof Error ? reason.message : String(reason)
  });
  shutdown("unhandledRejection");
});

process.on("uncaughtException", (error) => {
  logger.error("uncaught_exception", { error: error.message });
  shutdown("uncaughtException");
});

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
