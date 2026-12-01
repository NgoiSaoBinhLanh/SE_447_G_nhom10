function getHealth(_req, res) {
  res.status(200).json({
    status: "UP",
    service: "backend-realtime",
    timestamp: new Date().toISOString(),
  });
}

module.exports = { getHealth };
