var express = require('express');
var router = express.Router();
const controller = require('../../controllers/invoice.controller');
const { sendWhatsAppMessage } = require('../../utils/whatsapp');
const Invoice = require('../../models/invoice.model');
const Client = require('../../models/client.model');

router.get('/', controller.listInvoices);
router.post('/generate', controller.generateInvoice);
router.get('/:id/pdf', controller.generateInvoicePDF);
router.patch('/:id/status', controller.updateInvoiceStatus);

// send invoice via WhatsApp (stub: just sends a text with total)
router.post('/:id/send-whatsapp', async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });
    const client = await Client.findById(invoice.clientId);
    if (!client) return res.status(404).json({ success: false, message: 'Client not found' });

    const message = `Invoice ${invoice.invoiceNo}\nPeriod: ${new Date(invoice.fromDate).toLocaleDateString()} - ${new Date(invoice.toDate).toLocaleDateString()}\nTotal: ₹${invoice.total}`;
    const resp = await sendWhatsAppMessage({ phone: client.phone, message });
    if (resp.success) {
      invoice.status = 'sent';
      invoice.sentAt = new Date();
      await invoice.save();
    }
    return res.json({ success: resp.success, data: { invoiceId: invoice._id } });
  } catch (e) {
    return res.status(400).json({ success: false, message: e.message });
  }
});

module.exports = router;

