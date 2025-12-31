const router = require("express").Router();
const controller = require("../controllers/applicationController");

router.post("/", controller.createApplication);
router.get("/", controller.getApplications);
router.put("/:id/status", controller.updateStatus);
router.delete("/:id", controller.deleteApplication);

module.exports = router;