function requestLogger(req, res, next) {
  const start = Date.now();

  // Wait for response completion so res.statusCode reflects the final status
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[${req.method}] [${req.originalUrl}] [${res.statusCode}] [${duration}ms]`);
  });

  next();
}

module.exports = requestLogger;
