const express = require('express');
const controller = require('../controllers/applicationController');
const validateRequest = require('../middleware/validateRequest');
const {
  validateCreate,
  validateUpdate,
  validateListQuery,
} = require('../validators/applicationValidator');

// Authentication is applied where this router is mounted, in app.js.
const router = express.Router();

router.param('id', controller.checkId);

router.get('/', validateRequest(validateListQuery), controller.list);
// Must precede /:id, which would otherwise capture "summary".
router.get('/summary', controller.summary);
router.get('/:id', controller.getById);
router.post('/', validateRequest(validateCreate), controller.create);
router.put('/:id', validateRequest(validateUpdate), controller.update);
router.delete('/:id', controller.remove);

module.exports = router;
