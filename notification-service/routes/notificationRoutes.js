const express = require('express');
const { authMiddleware, roleMiddleware } = require('../middlewares/authMiddleware');
const { listNotifications } = require('../controllers/notificationController');

const router = express.Router();

function asyncHandler(callback) {
  return (req, res, next) => Promise.resolve(callback(req, res, next)).catch(next);
}

router.get('/', authMiddleware, roleMiddleware('admin'), asyncHandler(listNotifications));

module.exports = router;
