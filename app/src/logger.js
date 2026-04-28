const config = require("./config");

const levels = ["debug", "info", "warn", "error"];
const stderrLevels = new Set(["warn", "error"]);

function shouldLog(level) {
  return levels.indexOf(level) >= levels.indexOf(config.logLevel);
}

function write(level, message, metadata = {}) {
  if (!shouldLog(level)) {
    return;
  }

  const payload = {
    timestamp: new Date().toISOString(),
    level,
    service: config.serviceName,
    message,
    ...metadata
  };

  const line = JSON.stringify(payload);

  if (stderrLevels.has(level)) {
    console.error(line);
    return;
  }

  console.log(line);
}

module.exports = {
  debug: (message, metadata) => write("debug", message, metadata),
  info: (message, metadata) => write("info", message, metadata),
  warn: (message, metadata) => write("warn", message, metadata),
  error: (message, metadata) => write("error", message, metadata)
};
