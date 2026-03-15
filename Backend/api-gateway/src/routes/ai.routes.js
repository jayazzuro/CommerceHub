require("dotenv").config();
const express = require("express");
const router = express.Router();
const proxy = require("../utils/httpProxy");

router.use("/", proxy(process.env.AI_ANALYSIS_URL));

module.exports = router;
