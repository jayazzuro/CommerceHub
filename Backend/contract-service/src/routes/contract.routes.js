const express = require("express");
const { verifyToken } = require("../middlewares/verifyToken");
const router = express.Router();
const controller = require("../controller/contract.controller");

router.post("/auto", controller.autoCreate);
router.get("/verify/:id", controller.verify);
router.get("/public/verify/:id", controller.publicVerify);
router.get("/Explorer/:id", controller.getExplorer);

module.exports = router;
