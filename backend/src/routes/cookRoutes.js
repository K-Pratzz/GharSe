const router = require('express').Router();
const c = require('../controllers/cookController');
const { protect, authorize, requireVerifiedCook } = require('../middleware/auth');

router.use(protect, authorize('cook'));

router.get('/stats', c.stats);
router.get('/orders', c.myOrders);
router.patch('/orders/:id/status', c.updateOrderStatus);

router.get('/meals', c.myMeals);
router.post('/meals', requireVerifiedCook, c.createMeal);
router.put('/meals/:id', requireVerifiedCook, c.updateMeal);
router.delete('/meals/:id', requireVerifiedCook, c.deleteMeal);

module.exports = router;
