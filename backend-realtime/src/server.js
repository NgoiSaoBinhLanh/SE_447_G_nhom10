const http = require("http");
const app = require("./app");
const env = require("./config/env");
const { initSocketServer } = require("./sockets");

const server = http.createServer(app);
initSocketServer(server);

server.listen(env.port, () => {
  console.log(`backend-realtime listening on http://localhost:${env.port}`);
});

function shutdown() {
  server.close(() => {
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
