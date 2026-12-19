const router = require('express').Router();
const { identify, requireRole } = require('../middleware/demoUser');
const validateId = require('../middleware/validateId');
const r = require('../controllers/requestController');

router.use(identify);

router.get('/', requireRole('admin'), r.listAllRequests);
router.get('/mine', requireRole('receiver', 'volunteer'), r.listMyRequests);
router.get('/incoming', requireRole('donor'), r.listIncomingRequests);

router.patch('/:id/accept', validateId(), requireRole('donor'), r.acceptRequest);
router.patch('/:id/reject', validateId(), requireRole('donor'), r.rejectRequest);
router.patch('/:id/cancel', validateId(), requireRole('receiver', 'volunteer'), r.cancelRequest);
router.patch('/:id/confirm', validateId(), requireRole('donor', 'receiver', 'volunteer'), r.confirmRequest);

module.exports = router;
