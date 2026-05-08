const express = require('express');
const { authMiddleware, roleMiddleware } = require('../middlewares/authMiddleware');
const { validateMenu } = require('../validators/menuValidator');
const { listMenus, storeMenu, editMenu, removeMenu } = require('../controllers/menuController');

const router = express.Router();

function asyncHandler(callback) {
  return (req, res, next) => Promise.resolve(callback(req, res, next)).catch(next);
}

router.get('/', authMiddleware, asyncHandler(listMenus));
router.post('/', authMiddleware, roleMiddleware('admin'), validateMenu, asyncHandler(storeMenu));
router.put('/:id', authMiddleware, roleMiddleware('admin'), validateMenu, asyncHandler(editMenu));
router.delete('/:id', authMiddleware, roleMiddleware('admin'), asyncHandler(removeMenu));

module.exports = router;
