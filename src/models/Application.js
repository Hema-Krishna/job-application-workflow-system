const mongoose = require("mongoose");

const schema = new mongoose.Schema({
  company: String,
  role: String,
  status: { type: String, default: "Applied" },
  appliedDate: { type: Date, default: Date.now },
  notes: String
});

module.exports = mongoose.model("Application", schema);