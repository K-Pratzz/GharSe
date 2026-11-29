const router = require('express').Router();
const { listCooks } = require('../controllers/mealController');

router.get('/', listCooks);

module.exports = router;
