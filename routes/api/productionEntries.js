var express = require('express');
var router = express.Router();
const controller = require('../../controllers/productionEntry.controller');

router.get('/', controller.listEntries);
router.post('/', controller.createEntry);

module.exports = router;

