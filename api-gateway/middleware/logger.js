function logger(req, res, next) {
  console.log(`[gateway] ${req.method} ${req.originalUrl}`);
  next();
}

module.exports = logger;
