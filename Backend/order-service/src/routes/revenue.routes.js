const { verifyToken } = require("../middlewares/verifyToken");
const express = require("express");
const router = express.Router();
const controller = require("../controller/revenue.controller");
router.get("/daily/:storeId", verifyToken, controller.getDailyRevenue);
router.get("/weekly/:storeId", verifyToken, controller.getWeeklyRevenue);
router.get("/monthly/:storeId", verifyToken, controller.getMonthlyRevenue);

module.exports = router;
