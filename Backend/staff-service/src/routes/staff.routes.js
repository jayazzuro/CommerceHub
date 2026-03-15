const { verifyToken } = require("../middlewares/verifyToken");
const express = require("express");
const controller = require("../controller/staff.controller");
const upload = require("../middlewares/upload");
const router = express.Router();

router.get("/getEmp/:storeId", controller.getEmployeesByStore);
router.post(
  "/insertEmp/:storeId",
  upload.single("image"),
  controller.insertEmployee
);
router.put(
  "/updateEmp/:storeId/:id_employee",
  upload.single("image"),
  controller.updateEmployee
);
router.delete("/deleteEmp/:storeId/:id_employee", controller.deleteEmployee);

module.exports = router;
