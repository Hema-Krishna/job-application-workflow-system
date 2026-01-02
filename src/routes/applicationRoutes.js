const express = require("express");
const router = express.Router();
const controller = require("../controllers/applicationController");

router.post("/", controller.createApplication);
router.get("/", controller.getApplications);
router.put("/:id/status", controller.updateStatus);
router.delete("/:id", controller.deleteApplication);
router.get("/:id/audit", controller.getAuditLogs);

module.exports = router;