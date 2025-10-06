var express = require("express");

var router = express.Router();

const clientRoutes = require("./clients");
const productionEntryRoutes = require("./productionEntries");
const invoiceRoutes = require("./invoices");

router.use("/clients", clientRoutes);
router.use("/productionEntries", productionEntryRoutes);
router.use("/invoices", invoiceRoutes);

module.exports = router;
