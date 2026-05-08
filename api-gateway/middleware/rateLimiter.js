const requestHistory = new Map();

function rateLimiter(req, res, next) {
  const now = Date.now();
  const oneMinute = 60 * 1000;
  const maxRequest = 100;
  const key = req.ip;
  const history = requestHistory.get(key) || [];
  const recentRequests = history.filter((time) => now - time < oneMinute);

  recentRequests.push(now);
  requestHistory.set(key, recentRequests);

  if (recentRequests.length > maxRequest) {
    return res.status(429).json({
      success: false,
      message: 'Terlalu banyak request, coba lagi sebentar'
    });
  }

  next();
}

module.exports = rateLimiter;
