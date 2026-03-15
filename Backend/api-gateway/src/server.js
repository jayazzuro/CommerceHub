require("dotenv").config();
const express = require("express");
const authRoutes = require("./routes/auth.routes");
const ownerRoutes = require("./routes/owner.routes");
const storeRoutes = require("./routes/store.routes");
const cusRoutes = require("./routes/customer.routes");
const proRoutes = require("./routes/product.routes");
const staRoutes = require("./routes/staff.routes");
const ordRoutes = require("./routes/order.routes");
const conRoutes = require("./routes/contract.routes");
const pacRoutes = require("./routes/package.routes");
const aiRoutes = require("./routes/ai.routes");
const viewEngine = require("./config/viewEngine");

const app = express();
const port = process.env.PORT;
const hostname = process.env.HOST_NAME;

viewEngine(app);

app.use("/auth-SuperAdmin", authRoutes);
app.use("/owner-SuperAdmin", ownerRoutes);
app.use("/store-SuperAdmin", storeRoutes);
app.use("/customer-SuperAdmin", cusRoutes);
app.use("/product-SuperAdmin", proRoutes);
app.use("/employee-SuperAdmin", staRoutes);
app.use("/order-SuperAdmin", ordRoutes);
app.use("/contract-SuperAdmin", conRoutes);
app.use("/package-SuperAdmin", pacRoutes);
app.use("/ai-SuperAdmin", aiRoutes);

app.listen(port, hostname, () => {
  console.log(`API Gateway running at http://${hostname}:${port}`);
});
