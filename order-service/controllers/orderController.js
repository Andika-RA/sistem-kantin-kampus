const {
  createOrderWithStockUpdate,
  getCustomerOrders,
  getAllOrders,
  updateOrderStatus
} = require('../orderRepository');
const { publishNewOrder } = require('../rabbitPublisher');

async function createOrder(req, res) {
  const order = await createOrderWithStockUpdate(
    req.user,
    req.orderInput.menuId,
    req.orderInput.quantity
  );

  try {
    await publishNewOrder(order);
  } catch (error) {
    return res.status(201).json({
      message: 'Order berhasil dibuat, tapi event RabbitMQ gagal dikirim',
      warning: error.message,
      data: order
    });
  }

  return res.status(201).json({
    message: 'Order berhasil dibuat dan event dikirim ke RabbitMQ',
    data: order
  });
}

async function listMyOrders(req, res) {
  const orders = await getCustomerOrders(req.user.id);
  return res.json({ data: orders });
}

async function listAllOrders(req, res) {
  const orders = await getAllOrders();
  return res.json({ data: orders });
}

async function changeOrderStatus(req, res) {
  const allowedStatuses = ['pending', 'diproses', 'selesai', 'dibatalkan'];

  if (!allowedStatuses.includes(req.body.status)) {
    return res.status(400).json({ message: 'Status tidak valid' });
  }

  const result = await updateOrderStatus(Number(req.params.id), req.body.status);

  if (result.affectedRows === 0) {
    return res.status(404).json({ message: 'Order tidak ditemukan' });
  }

  return res.json({ message: 'Status order berhasil diubah' });
}

module.exports = {
  createOrder,
  listMyOrders,
  listAllOrders,
  changeOrderStatus
};
