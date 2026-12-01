function notFoundHandler(req, res) {
  res.status(404).json({
    status: 404,
    code: "NOT_FOUND",
    message: `Route not found: ${req.method} ${req.originalUrl}`,
    timestamp: new Date().toISOString(),
  });
}

function errorHandler(err, _req, res, _next) {
  const status = err.statusCode || 500;
  res.status(status).json({
    status,
    code: err.code || "INTERNAL_ERROR",
    message: err.message || "Internal server error",
    timestamp: new Date().toISOString(),
  });
}

module.exports = { notFoundHandler, errorHandler };
