require("dotenv").config();
const express = require("express");
const configViewEngine = require("./config/viewEngine.js");
const contractRoutes = require("./routes/contract.routes.js");
const PaymentRoutes = require("./routes/payment.routes.js");
const path = require("path");

const app = express();
const port = process.env.PORT;
const hostname = process.env.HOST_NAME;

configViewEngine(app);
app.use("/img", express.static(path.join(__dirname, "public", "img")));

app.use(
  "/contracts",
  express.static(path.join(__dirname, "uploads", "contracts"))
);

app.use("/api", contractRoutes);
app.use("/api/payments", PaymentRoutes);
app.listen(port, hostname, () => {
  console.log(`Contract-service running at http://${hostname}:${port}/api`);
});
