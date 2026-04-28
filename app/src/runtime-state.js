let shuttingDown = false;

function startShutdown() {
  shuttingDown = true;
}

function isShuttingDown() {
  return shuttingDown;
}

module.exports = {
  startShutdown,
  isShuttingDown
};
