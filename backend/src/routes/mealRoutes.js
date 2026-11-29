const router = require('express').Router();
const { listMeals, getMeal } = require('../controllers/mealController');

router.get('/', listMeals);
router.get('/:id', getMeal);

module.exports = router;
