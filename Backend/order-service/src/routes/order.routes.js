const { verifyToken } = require("../middlewares/verifyToken");
const express = require("express");
const router = express.Router();
const controller = require("../controller/order.controller");

router.post("/createOder", verifyToken, controller.createMultiStoreOrder);
router.get(
  "/getOderByStore/:storeId",
  verifyToken,
  controller.getOrdersByStore
);

router.get(
  "/getOrderCountByCustomer/:id_cus",
  verifyToken,
  controller.getOrderCountByCustomer
);

router.get("/getOrderItems/:orderId", verifyToken, controller.getOrderItems);
module.exports = router;
