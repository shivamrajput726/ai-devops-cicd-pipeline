function toNumber(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  return Number.isNaN(parsed) ? fallback : parsed;
}

function toBoolean(value, fallback) {
  if (value === undefined) {
    return fallback;
  }

  if (value === "true") {
    return true;
  }

  if (value === "false") {
    return false;
  }

  return fallback;
}

function sanitizePort(value, fallback) {
  const parsed = toNumber(value, fallback);

  if (parsed < 1 || parsed > 65535) {
    return fallback;
  }

  return parsed;
}

function sanitizeLogLevel(value) {
  const allowedLevels = new Set(["debug", "info", "warn", "error"]);
  return allowedLevels.has(value) ? value : "info";
}

const config = {
  serviceName: "nodejs-devops-app",
  port: sanitizePort(process.env.PORT, 3000),
  nodeEnv: process.env.NODE_ENV || "production",
  logLevel: sanitizeLogLevel(process.env.LOG_LEVEL || "info"),
  appVersion: process.env.APP_VERSION || "1.0.0",
  trustProxy: toBoolean(process.env.TRUST_PROXY, false),
  shutdownTimeoutMs: toNumber(process.env.SHUTDOWN_TIMEOUT_MS, 10000),
  requestTimeoutMs: toNumber(process.env.REQUEST_TIMEOUT_MS, 15000),
  keepAliveTimeoutMs: toNumber(process.env.KEEP_ALIVE_TIMEOUT_MS, 5000),
  headersTimeoutMs: toNumber(process.env.HEADERS_TIMEOUT_MS, 16000)
};

module.exports = config;
