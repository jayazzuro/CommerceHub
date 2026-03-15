require("dotenv").config();
const express = require("express");
const router = express.Router();
const proxy = require("../utils/httpProxy");

router.use("/", proxy(process.env.CONTRACT_SERVICE_URL));

module.exports = router;
