const Application = require("../models/Application");
const AuditLog = require("../models/AuditLog");
const statusRules = require("../rules/statusRules");

// Create application
exports.createApplication = async (req, res) => {
  try {
    const { company, role, notes } = req.body;
    
    if (!company?.trim() || !role?.trim()) {
      return res.status(400).json({ error: "Company and role required" });
    }
    
    const app = await Application.create({
      company: company.trim(),
      role: role.trim(),
      notes: notes?.trim() || ""
    });
    
    // Log initial status
    await AuditLog.create({
      applicationId: app._id,
      oldStatus: null,
      newStatus: "Applied"
    });
    
    res.redirect("/");
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
};

// Get all applications
exports.getApplications = async (req, res) => {
  const apps = await Application.find().sort({ appliedDate: -1 });
  res.json(apps);
};

// Update status
exports.updateStatus = async (req, res) => {
  const { id } = req.params;
  const { newStatus } = req.body;

  const application = await Application.findById(id);
  if (!application) {
    return res.status(404).json({ message: "Application not found" });
  }

  const allowed = statusRules[application.status];
  if (!allowed.includes(newStatus)) {
    return res.status(400).json({ message: "Invalid status change" });
  }

  // Create audit log
  await AuditLog.create({
    applicationId: id,
    oldStatus: application.status,
    newStatus
  });

  // Update application
  application.status = newStatus;
  await application.save();

  res.json(application);
};

// Delete application
exports.deleteApplication = async (req, res) => {
  try {
    const { id } = req.params;
    
    const application = await Application.findById(id);
    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    await Application.findByIdAndDelete(id);
    await AuditLog.deleteMany({ applicationId: id });

    res.json({ success: true, message: "Application deleted" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// Get audit logs
exports.getAuditLogs = async (req, res) => {
  try {
    const { id } = req.params;
    const logs = await AuditLog.find({ applicationId: id }).sort({ changedAt: -1 });
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};