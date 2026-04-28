const assert = require("node:assert/strict");
const app = require("../src/app");

async function main() {
  const server = await new Promise((resolve) => {
    const instance = app.listen(0, () => resolve(instance));
  });

  try {
    const { port } = server.address();
    const healthResponse = await fetch(`http://127.0.0.1:${port}/health`);
    const healthBody = await healthResponse.json();
    const readinessResponse = await fetch(`http://127.0.0.1:${port}/readyz`);
    const readinessBody = await readinessResponse.json();
    const livenessResponse = await fetch(`http://127.0.0.1:${port}/livez`);
    const livenessBody = await livenessResponse.json();
    const notFoundResponse = await fetch(`http://127.0.0.1:${port}/missing`);
    const notFoundBody = await notFoundResponse.json();
    const invalidJsonResponse = await fetch(`http://127.0.0.1:${port}/health`, {
      method: "POST",
      headers: {
        "content-type": "application/json"
      },
      body: "{invalid-json"
    });
    const invalidJsonBody = await invalidJsonResponse.json();

    assert.equal(healthResponse.status, 200);
    assert.equal(healthBody.status, "ok");
    assert.equal(healthBody.ready, true);
    assert.equal(healthBody.environment, "production");
    assert.ok(healthBody.timestamp);
    assert.ok(typeof healthBody.uptime === "number");
    assert.ok(healthResponse.headers.get("x-request-id"));

    assert.equal(readinessResponse.status, 200);
    assert.equal(readinessBody.status, "ok");

    assert.equal(livenessResponse.status, 200);
    assert.equal(livenessBody.status, "ok");

    assert.equal(notFoundResponse.status, 404);
    assert.equal(notFoundBody.error, "Not Found");
    assert.ok(notFoundBody.requestId);

    assert.equal(invalidJsonResponse.status, 400);
    assert.equal(invalidJsonBody.error, "Bad Request");
    assert.ok(invalidJsonBody.requestId);

    console.log("Health endpoint test passed.");
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => {
        if (error) {
          reject(error);
          return;
        }

        resolve();
      });
    });
  }
}

main().catch((error) => {
  console.error("Health endpoint test failed.");
  console.error(error);
  process.exit(1);
});
