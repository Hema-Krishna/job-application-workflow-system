const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema({
  company: String,
  role: String,
  status: {
    type: String,
    default: "Applied"
  },
  notes: String,
  appliedDate: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Application", applicationSchema);