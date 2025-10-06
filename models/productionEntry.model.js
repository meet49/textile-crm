const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const ProductionEntry = new Schema({
    clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'clients', required: true },
    date: { type: Date, required: true },
    description: { type: String, required: true },  
    qty: { type: Number, required: true },
    rate: { type: Number, required: true },
    amount: { type: Number, required: true },
}, { timestamps: true });

const ProductionEntryModel = mongoose.model("productionEntries", ProductionEntry);

module.exports = ProductionEntryModel