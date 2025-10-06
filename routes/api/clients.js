var express = require('express');
var router = express.Router();
const controller = require('../../controllers/client.controller');

router.get('/', controller.listClients);
router.post('/', controller.createClient);
router.get('/:id', controller.getClient);
router.put('/:id', controller.updateClient);
router.delete('/:id', controller.deleteClient);

module.exports = router;

