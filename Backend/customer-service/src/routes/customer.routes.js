const { verifyToken } = require("../middlewares/verifyToken");
const express = require("express");
const router = express.Router();
const controller = require("../controller/customer.controller");

router.get("/cus/:storeId", verifyToken, controller.getCustomersByStore);
router.get("/cusById/:id_cus", verifyToken, controller.getCustomerById);
module.exports = router;
