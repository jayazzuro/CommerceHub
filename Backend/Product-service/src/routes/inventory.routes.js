const { verifyToken } = require("../middlewares/verifyToken");
const express = require("express");
const controller = require("../controller/inventory.controller");
const router = express.Router();

router.get("/invetory/:store_id", verifyToken, controller.getInventory);
router.get(
  "/invetoryByPro/:store_id/:product_id",
  verifyToken,
  controller.getInventoryByProduct
);
router.put(
  "/importInv/:store_id/:product_id",
  verifyToken,
  controller.importStock
);
router.put(
  "/exportInv/:store_id/:product_id",
  verifyToken,
  controller.exportStock
);
module.exports = router;
