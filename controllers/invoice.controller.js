const Invoice = require("../models/invoice.model");
const ProductionEntry = require("../models/productionEntry.model");
const Client = require("../models/client.model");
const { sendSuccessResponse, sendErrorResponse } = require("../utils/response");
const ejs = require('ejs');
const puppeteer = require('puppeteer');
const path = require('path');

function generateInvoiceNumber() {
    const now = new Date();
    return `INV-${now.getFullYear()}${(now.getMonth()+1).toString().padStart(2,'0')}${now.getDate().toString().padStart(2,'0')}-${now.getTime().toString().slice(-6)}`;
}

function formatDate(date) {
    return new Date(date).toLocaleDateString('en-US', { 
        day: 'numeric', 
        month: 'short', 
        year: 'numeric' 
    });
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

exports.generateInvoicePDF = async (req, res) => {
    let browser;
    try {
        const { id } = req.params;
        
        const invoice = await Invoice.findById(id);
        if (!invoice) return sendErrorResponse(res, { message: 'Invoice not found' }, 404);

        const client = await Client.findById(invoice.clientId);
        if (!client) return sendErrorResponse(res, { message: 'Client not found' }, 404);

        const entries = await ProductionEntry.find({
            clientId: invoice.clientId,
            date: { $gte: invoice.fromDate, $lte: invoice.toDate }
        }).sort({ date: 1 });

        // Prepare data for template
        const templateData = {
            invoiceNo: invoice.invoiceNo,
            invoiceDate: formatDate(invoice.createdAt),
            dueDate: formatDate(invoice.toDate),
            client: {
                name: client.name,
                address: client.address,
                phone: client.phone,
                email: client.email
            },
            entries: entries,
            subtotal: invoice.subtotal,
            tax: invoice.tax,
            discount: invoice.discount,
            total: invoice.total,
            companyLogo: null, // Add your logo path here if needed
            companyDetails: {
                name: 'YOUR COMPANY NAME',
                address: 'Company address',
                city: 'City, State',
                phone: '+91 00000 00000',
                website: 'www.yourwebsite.com'
            },
            paymentDetails: {
                paypal: 'yourcompany@email.com',
                bank: 'xx bank'
            }
        };

        // Render EJS template
        const templatePath = path.join(__dirname, '../views/invoice.ejs'); // Update the path to your EJS templateoice.ejs');
        const html = await ejs.renderFile(templatePath, templateData);

        // Generate PDF using Puppeteer
        browser = await puppeteer.launch({
            headless: 'new',
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });

        const page = await browser.newPage();
        await page.setContent(html, { waitUntil: 'networkidle0' });

        const pdf = await page.pdf({
            format: 'A4',
            printBackground: true,
            margin: {
                top: '20px',
                right: '20px',
                bottom: '20px',
                left: '20px'
            }
        });

        await browser.close();

        // Send PDF
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=invoice-${invoice.invoiceNo}.pdf`);
        res.send(pdf);

    } catch (error) {
        if (browser) await browser.close();
        return sendErrorResponse(res, { message: error.message }, 400);
    }
}

exports.updateInvoiceStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        
        if (!['draft', 'sent', 'paid', 'cancelled'].includes(status)) {
            return sendErrorResponse(res, { message: 'Invalid status' }, 400);
        }

        const invoice = await Invoice.findByIdAndUpdate(
            id, 
            { status }, 
            { new: true }
        );
        
        if (!invoice) return sendErrorResponse(res, { message: 'Invoice not found' }, 404);
        
        return sendSuccessResponse(res, { data: invoice });
    } catch (error) {
        return sendErrorResponse(res, { message: error.message }, 400);
    }
}