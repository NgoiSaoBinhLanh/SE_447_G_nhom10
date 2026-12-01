const path = require("path");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(__dirname, "../../../.env") });
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const env = {
  port: Number(process.env.BACKEND_REALTIME_PORT || 4000),
  corsOrigin: (process.env.CORS_ORIGIN || "http://localhost:3000")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  redisUrl: process.env.REDIS_URL || "redis://localhost:6379",
  jwtAccessSecret:
    process.env.JWT_ACCESS_SECRET ||
    "change_me_access_secret_min_32_chars_local_dev",
  coreApiUrl:
    process.env.CORE_API_URL || "http://localhost:8080/api/v1",
  internalSecret:
    process.env.INTERNAL_SERVICE_SECRET || "amoura_internal_secret_dev",
  nodeEnv: process.env.NODE_ENV || "development",
};

module.exports = env;
