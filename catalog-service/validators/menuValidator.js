function validateMenu(req, res, next) {
  const { name, price, stock } = req.body;

  if (!name || Number(price) <= 0 || Number(stock) < 0) {
    return res.status(400).json({ message: 'name, price, dan stock wajib valid' });
  }

  next();
}

module.exports = {
  validateMenu
};
