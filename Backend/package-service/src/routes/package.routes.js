const { verifyToken } = require("../middlewares/verifyToken");
const express = require("express");
const controller = require("../controller/package.controller");
const router = express.Router();

router.get("/packages", controller.getAllPackages);
router.get("/getUserPackages", verifyToken, controller.getUserPackages);
router.post(
  "/user-packages/register/:packageId",
  verifyToken,
  controller.registerPackage
);
router.get("/getPackageById/:id", controller.getPackageById);
router.get("/getByContract/:contractId", controller.getByContract);

router.post("/packages", verifyToken, controller.createPackage);
router.put("/packages/:id", verifyToken, controller.updatePackage);
router.delete("/packages/:id", verifyToken, controller.deletePackage);
router.patch("/packages/:id/active", verifyToken, controller.toggleActive);
router.patch(
  "/packages/:id/highlight",
  verifyToken,
  controller.toggleHighlight
);

module.exports = router;
