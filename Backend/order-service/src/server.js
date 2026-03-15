require("dotenv").config();
const express = require("express");
const configViewEngine = require("./config/viewEngine.js");
const orderRoutes = require("./routes/order.routes.js");
const revenueRoutes = require("./routes/revenue.routes.js");

const app = express();
const port = process.env.PORT;
const hostname = process.env.HOST_NAME;

configViewEngine(app);

app.use("/api", orderRoutes);
app.use("/api/revenue", revenueRoutes);

app.listen(port, hostname, () => {
  console.log(`Order-service running at http://${hostname}:${port}/api`);
});
