function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
}

function errorHandler(err, req, res, next) {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ message: "Invalid JSON payload" });
  }
  if (err.name === "CastError") return res.status(400).json({ message: "Invalid task ID format" });
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((item) => ({ field: item.path, message: item.message }));
    return res.status(400).json({ message: errors.map((item) => item.message).join("; "), errors });
  }
  const status = err.statusCode || 500;
  if (status >= 500) console.error(err);
  return res.status(status).json({ message: err.message || "Internal server error" });
}

module.exports = { notFound, errorHandler };
