var express = require('express');
var router = express.Router();
const controller = require('../../controllers/productionEntry.controller');

router.get('/', controller.listEntries);
router.post('/', controller.createEntry);
router.get('/:id', controller.getEntryById);
router.put('/:id', controller.updateEntry);
router.delete('/:id', controller.deleteEntry);

module.exports = router;

