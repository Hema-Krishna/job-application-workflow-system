const Application = require("../models/Application");
const AuditLog = require("../models/AuditLog");

exports.createApplication = async (req, res) => {
  const app = await Application.create(req.body);
  res.json(app);
};

exports.getApplications = async (req, res) => {
  res.json(await Application.find());
};

exports.updateStatus = async (req, res) => {
  const app = await Application.findById(req.params.id);
  const oldStatus = app.status;
  app.status = req.body.status;
  await app.save();
  await AuditLog.create({ applicationId: app._id, oldStatus, newStatus: app.status });
  res.json(app);
};

exports.deleteApplication = async (req, res) => {
  await Application.findByIdAndDelete(req.params.id);
  res.json({ message: "Deleted" });
};