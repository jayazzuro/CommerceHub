const { verifyToken } = require("../middlewares/verifyToken");
const express = require("express");
const router = express.Router();
const controller = require("../controller/owner.controller");

router.get("/AllOwner", verifyToken, controller.getAllOwner);
router.get("/DetailOwner/:owner_id", verifyToken, controller.getOwnDetail);
router.put(
  "/UpdateOwnerStatus/:id_own",
  verifyToken,
  controller.capNhatTrangThaiOwner
);
router.post("/createOwner", verifyToken, controller.createOwner);
router.delete("/delOwner/:owner_id", verifyToken, (req, res, next) => {
  if (req.user.role !== "superadmin") {
    controller.deleteOwner(req, res);
  }
});
module.exports = router;
