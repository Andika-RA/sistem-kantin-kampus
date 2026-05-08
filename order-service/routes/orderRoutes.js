const express = require('express');
const { authMiddleware, roleMiddleware } = require('../middlewares/authMiddleware');
const { validateOrder } = require('../validators/orderValidator');
const {
  createOrder,
  listMyOrders,
  listAllOrders,
  changeOrderStatus
} = require('../controllers/orderController');

const router = express.Router();

function asyncHandler(callback) {
  return (req, res, next) => Promise.resolve(callback(req, res, next)).catch(next);
}

router.post('/', authMiddleware, roleMiddleware('customer'), validateOrder, asyncHandler(createOrder));
router.get('/my', authMiddleware, roleMiddleware('customer'), asyncHandler(listMyOrders));
router.get('/', authMiddleware, roleMiddleware('admin'), asyncHandler(listAllOrders));
router.patch('/:id/status', authMiddleware, roleMiddleware('admin'), asyncHandler(changeOrderStatus));

module.exports = router;
