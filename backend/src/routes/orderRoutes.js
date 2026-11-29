const router = require('express').Router();
const { createOrder, myOrders, getOrder, cancelOrder } = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.post('/', authorize('customer'), createOrder);
router.get('/my-orders', authorize('customer'), myOrders);
router.patch('/:id/cancel', authorize('customer'), cancelOrder);
router.get('/:id', getOrder); // access checked inside the controller

module.exports = router;
