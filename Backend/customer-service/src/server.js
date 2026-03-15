require("dotenv").config();
const express = require("express");
const configViewEngine = require("./config/viewEngine.js");
const customerRoutes = require("./routes/customer.routes.js");

const app = express();
const port = process.env.PORT;
const hostname = process.env.HOST_NAME;

configViewEngine(app);

app.use("/api", customerRoutes);

app.listen(port, hostname, () => {
  console.log(`Customer-service running at http://${hostname}:${port}/api`);
});
