require("dotenv").config();
const express = require("express");
const configViewEngine = require("./config/viewEngine.js");
const ownerRoutes = require("./routes/owner.routes.js");

const app = express();
const port = process.env.PORT;
const hostname = process.env.HOST_NAME;

configViewEngine(app);

app.use("/api", ownerRoutes);

app.listen(port, hostname, () => {
  console.log(`Owner-service running at http://${hostname}:${port}/api`);
});
