const express = require("express");
const router = express.Router();
const controller = require("../controller/auth_user.controller");

router.post("/registerUser", controller.registerUser);
router.post("/loginUser", controller.loginUser);
router.get("/getUser/:id", controller.getUserById);

module.exports = router;
