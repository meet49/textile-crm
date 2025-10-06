const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const ClientSchema = new Schema({
    name: { type: String, required: true },
    gstin: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String },
    address: { type: String },
}, { timestamps: true })

const ClientModel = mongoose.model('clients', ClientSchema);

module.exports = ClientModel