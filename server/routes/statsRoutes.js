const router = require('express').Router();
const { identify, requireRole } = require('../middleware/demoUser');
const s = require('../controllers/statsController');

router.use(identify);
router.get('/donor', requireRole('donor'), s.donorStats);
router.get('/admin', requireRole('admin'), s.adminStats);

module.exports = router;
