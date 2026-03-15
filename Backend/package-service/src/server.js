require("dotenv").config();
const express = require("express");
const configViewEngine = require("./config/viewEngine.js");
const package = require("./routes/package.routes.js");

const app = express();
const port = process.env.PORT;
const hostname = process.env.HOST_NAME;

configViewEngine(app);

app.use("/api", package);

app.listen(port, hostname, () => {
  console.log(`Packages-service running at http://${hostname}:${port}/api`);
});
