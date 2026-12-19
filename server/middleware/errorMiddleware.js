export const notFound = (req, res, next) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.originalUrl}` });
};

export const errorHandler = (err, req, res, next) => {
  const status = res.statusCode >= 400 ? res.statusCode : 500;
  if (process.env.NODE_ENV !== "test") {
    console.error(err);
  }
  res.status(status).json({
    success: false,
    message: status === 500 ? "Internal server error" : err.message
  });
};