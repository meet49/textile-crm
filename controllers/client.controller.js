const Client = require("../models/client.model");
const { sendSuccessResponse, sendErrorResponse } = require("../utils/response");

exports.createClient = async (req, res) => {
    try {
        const client = await Client.create(req.body);
        return sendSuccessResponse(res, { data: client }, 201);
    } catch (error) {
        return sendErrorResponse(res, { message: error.message }, 400);
    }
}

exports.listClients = async (req, res) => {
    try {
        const { search } = req.query;
        const filter = search ? { name: { $regex: search, $options: 'i' } } : {};
        const clients = await Client.find(filter).sort({ createdAt: -1 });
        return sendSuccessResponse(res, { data: clients });
    } catch (error) {
        return sendErrorResponse(res, { message: error.message });
    }
}

exports.getClient = async (req, res) => {
    try {
        const client = await Client.findById(req.params.id);
        if (!client) return sendErrorResponse(res, { message: 'Client not found' }, 404);
        return sendSuccessResponse(res, { data: client });
    } catch (error) {
        return sendErrorResponse(res, { message: error.message }, 400);
    }
}

exports.updateClient = async (req, res) => {
    try {
        const client = await Client.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!client) return sendErrorResponse(res, { message: 'Client not found' }, 404);
        return sendSuccessResponse(res, { data: client });
    } catch (error) {
        return sendErrorResponse(res, { message: error.message }, 400);
    }
}

exports.deleteClient = async (req, res) => {
    try {
        const client = await Client.findByIdAndDelete(req.params.id);
        if (!client) return sendErrorResponse(res, { message: 'Client not found' }, 404);
        return sendSuccessResponse(res, { message: 'Deleted' });
    } catch (error) {
        return sendErrorResponse(res, { message: error.message }, 400);
    }
}

