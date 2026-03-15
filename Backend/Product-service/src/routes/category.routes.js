const { verifyToken } = require("../middlewares/verifyToken");
const express = require("express");
const controller = require("../controller/category.controller");
const router = express.Router();

router.get("/getCate/:store_id", verifyToken, controller.getCate);
router.post("/addCate/:store_id", verifyToken, controller.addCate);
router.delete(
  "/deleteCate/:store_id/:id_cat",
  verifyToken,
  controller.deleteCate
);
router.put("/updateCate/:store_id/:id_cat", verifyToken, controller.updateCate);

module.exports = router;
