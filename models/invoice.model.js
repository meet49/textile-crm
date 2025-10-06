const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const InvoiceSchema = new Schema({
    invoiceNo: { type: String, required: true },
  clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'clients', required: true },
  fromDate: { type: Date, required: true },
  toDate: { type: Date, required: true },
  subtotal: { type: Number, required: true },
  tax: { type: Number, default: 0 },
  discount: { type: Number, default: 0 },
  total: { type: Number, required: true },
  pdfUrl: { type: String },
  status: { type: String, default: 'draft' }, // draft | sent | paid
  sentAt: { type: Date }
}, { timestamps: true });

const InvoiceModel = mongoose.model("invoices", InvoiceSchema);

module.exports = InvoiceModel