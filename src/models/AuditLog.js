const mongoose = require("mongoose");

const schema = new mongoose.Schema({
  applicationId: mongoose.Schema.Types.ObjectId,
  oldStatus: String,
  newStatus: String,
  changedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("AuditLog", schema);