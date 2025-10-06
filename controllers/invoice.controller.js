const Invoice = require("../models/invoice.model");
const ProductionEntry = require("../models/productionEntry.model");
const Client = require("../models/client.model");
const { sendSuccessResponse, sendErrorResponse } = require("../utils/response");

function generateInvoiceNumber() {
    const now = new Date();
    return `INV-${now.getFullYear()}${(now.getMonth()+1).toString().padStart(2,'0')}${now.getDate().toString().padStart(2,'0')}-${now.getTime().toString().slice(-6)}`;
}

exports.listInvoices = async (req, res) => {
    try {
        const { clientId, fromDate, toDate, status } = req.query;
        const filter = {};
        if (clientId) filter.clientId = clientId;
        if (status) filter.status = status;
        if (fromDate || toDate) {
            filter.createdAt = {};
            if (fromDate) filter.createdAt.$gte = new Date(fromDate);
            if (toDate) filter.createdAt.$lte = new Date(toDate);
        }
        const invoices = await Invoice.find(filter).sort({ createdAt: -1 });
        return sendSuccessResponse(res, { data: invoices });
    } catch (error) {
        return sendErrorResponse(res, { message: error.message }, 400);
    }
}

exports.generateInvoice = async (req, res) => {
    try {
        const { clientId, fromDate, toDate, tax = 0, discount = 0 } = req.body;
        if (!clientId || !fromDate || !toDate) {
            return sendErrorResponse(res, { message: 'clientId, fromDate, toDate are required' }, 400);
        }

        const client = await Client.findById(clientId);
        if (!client) return sendErrorResponse(res, { message: 'Client not found' }, 404);

        const entries = await ProductionEntry.find({
            clientId,
            date: { $gte: new Date(fromDate), $lte: new Date(toDate) }
        }).sort({ date: 1 });

        const subtotal = entries.reduce((sum, e) => sum + (e.amount || (e.qty * e.rate)), 0);
        const total = subtotal + Number(tax) - Number(discount);

        const invoice = await Invoice.create({
            invoiceNo: generateInvoiceNumber(),
            clientId,
            fromDate: new Date(fromDate),
            toDate: new Date(toDate),
            subtotal,
            tax,
            discount,
            total,
            status: 'draft'
        });

        return sendSuccessResponse(res, { data: { invoice, entries } }, 201);
    } catch (error) {
        return sendErrorResponse(res, { message: error.message }, 400);
    }
}

