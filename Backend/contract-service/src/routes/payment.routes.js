const express = require("express");
const router = express.Router();
const controller = require("../controller/payment.controller");

router.post("/momo", controller.createMomoPayment);
router.get("/momo-return", controller.momoReturn);
router.post("/momo-notify", controller.momoNotify);
router.get("/invoice/:orderId", controller.getInvoice);

module.exports = router;
