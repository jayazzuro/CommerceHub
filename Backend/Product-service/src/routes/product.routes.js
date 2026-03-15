const { verifyToken } = require("../middlewares/verifyToken");
const express = require("express");
const controller = require("../controller/product.controller");
const router = express.Router();

router.get("/getPro/:store_id", verifyToken, controller.getProductByStore);
router.get("/getProductById/:id_prod", verifyToken, controller.getProductById);
router.get(
  "/getProductByStoreAndId/:store_id/:product_id",
  controller.getProductByStoreAndId
);

router.post("/insertPro/:store_id", verifyToken, controller.insertProduct);
router.put(
  "/updatePro/:store_id/:id_prod",
  verifyToken,
  controller.updateProduct
);
router.delete(
  "/deletePro/:store_id/:id_prod",
  verifyToken,
  controller.deleteProduct
);

module.exports = router;
