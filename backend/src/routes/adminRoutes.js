const router = require('express').Router();
const a = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));

router.get('/stats', a.stats);
router.get('/users', a.listUsers);
router.patch('/users/:id/status', a.setUserStatus);
router.get('/cooks/pending', a.pendingCooks);
router.patch('/cooks/:id/verify', a.verifyCook);
router.get('/orders', a.listOrders);
router.get('/meals', a.listMeals);
router.delete('/meals/:id', a.deleteMeal);

module.exports = router;
