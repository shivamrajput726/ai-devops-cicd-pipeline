const http = require("node:http");

const port = process.env.PORT || 3000;

const request = http.get(
  {
    host: "127.0.0.1",
    port,
    path: "/livez",
    timeout: 4000
  },
  (response) => {
    if (response.statusCode === 200) {
      process.exit(0);
    }

    process.exit(1);
  }
);

request.on("error", () => {
  process.exit(1);
});

request.on("timeout", () => {
  request.destroy();
  process.exit(1);
});
