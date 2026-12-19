const router = require('express').Router();
const { identify, requireRole } = require('../middleware/demoUser');
const validateId = require('../middleware/validateId');
const d = require('../controllers/donationController');
const r = require('../controllers/requestController');

router.use(identify);

router.get('/mine', requireRole('donor'), d.listMyDonations); // must be before /:id
router.route('/').get(d.listDonations).post(requireRole('donor'), d.createDonation);
router
  .route('/:id')
  .all(validateId())
  .get(d.getDonation)
  .put(requireRole('donor'), d.updateDonation)
  .delete(requireRole('donor'), d.deleteDonation);

router
  .route('/:id/requests')
  .all(validateId())
  .get(r.listDonationRequests)
  .post(requireRole('receiver', 'volunteer'), r.createRequest);

module.exports = router;
