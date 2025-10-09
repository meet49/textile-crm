const ProductionEntry = require("../models/productionEntry.model");
const { sendSuccessResponse, sendErrorResponse } = require("../utils/response");

exports.createEntry = async (req, res) => {
    try {
        const entry = await ProductionEntry.create(req.body);
        return sendSuccessResponse(res, { data: entry }, 201);
    } catch (error) {
        return sendErrorResponse(res, { message: error.message }, 400);
    }
}

exports.listEntries = async (req, res) => {
    try {
        const { clientId, fromDate, toDate } = req.query;
        const filter = {};
        if (clientId) filter.clientId = clientId;
        if (fromDate || toDate) {
            filter.date = {};
            if (fromDate) filter.date.$gte = new Date(fromDate);
            if (toDate) filter.date.$lte = new Date(toDate);
        }
        const entries = await ProductionEntry.find(filter).sort({ date: -1 });
        return sendSuccessResponse(res, { data: entries });
    } catch (error) {
        return sendErrorResponse(res, { message: error.message }, 400);
    }
}

exports.getEntryById = async (req, res) => {
    try {
        const { id } = req.params;
        const entry = await ProductionEntry.findById(id);
        if (!entry) {
            return sendErrorResponse(res, { message: 'Production entry not found' }, 404);
        }
        return sendSuccessResponse(res, { data: entry });
    } catch (error) {
        return sendErrorResponse(res, { message: error.message }, 400);
    }
}

exports.updateEntry = async (req, res) => {
    try {
        const { id } = req.params;
        const entry = await ProductionEntry.findByIdAndUpdate(id, req.body, { new: true });
        if (!entry) {
            return sendErrorResponse(res, { message: 'Production entry not found' }, 404);
        }
        return sendSuccessResponse(res, { data: entry });
    } catch (error) {
        return sendErrorResponse(res, { message: error.message }, 400);
    }
}

exports.deleteEntry = async (req, res) => {
    try {
        const { id } = req.params;
        const entry = await ProductionEntry.findByIdAndDelete(id);
        if (!entry) {
            return sendErrorResponse(res, { message: 'Production entry not found' }, 404);
        }
        return sendSuccessResponse(res, { message: 'Production entry deleted successfully' });
    } catch (error) {
        return sendErrorResponse(res, { message: error.message }, 400);
    }
}

