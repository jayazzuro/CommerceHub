const express = require("express");
const router = express.Router();
const controller = require("../controller/auth.controller");
const { verifyToken } = require("../utils/jwt");

router.post("/login", controller.login);
router.post("/users", controller.createUser);
router.put("/update-store", verifyToken, controller.updateStoreForAdmin);

router.get("/dashboard/:storeId", verifyToken, async (req, res) => {
  const { storeId } = req.params;

  res.json({
    stats: [
      {
        label: "Doanh thu",
        value: 120000,
        delta: "+5%",
        icon: "💰",
        accent: "green",
      },
      {
        label: "Khách hàng",
        value: 350,
        delta: "+12%",
        icon: "👥",
        accent: "blue",
      },
    ],
    areaData: [
      { date: "2025-12-01", value: 100 },
      { date: "2025-12-02", value: 120 },
    ],
    bars: [
      { category: "Áo", count: 50 },
      { category: "Quần", count: 30 },
    ],
    orders: [
      { id: 1, customer: "Nguyễn Văn A", total: 500000, status: "Hoàn tất" },
      { id: 2, customer: "Trần Thị B", total: 300000, status: "Đang xử lý" },
    ],
  });
});

module.exports = router;
