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

