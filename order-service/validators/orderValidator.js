function validateOrder(req, res, next) {
  const menuId = Number(req.body.menu_id);
  const quantity = Number(req.body.quantity);

  if (!Number.isInteger(menuId) || !Number.isInteger(quantity) || quantity <= 0) {
    return res.status(400).json({ message: 'menu_id dan quantity wajib valid' });
  }

  req.orderInput = {
    menuId,
    quantity
  };

  next();
}

module.exports = {
  validateOrder
};
