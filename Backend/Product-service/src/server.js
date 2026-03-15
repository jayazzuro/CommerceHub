require("dotenv").config();
const express = require("express");
const configViewEngine = require("./config/viewEngine.js");
const productRoutes = require("./routes/product.routes.js");
const cateRoutes = require("./routes/category.routes.js");
const inventoryRoutes = require("./routes/inventory.routes.js");
const path = require("path");

const app = express();
const port = process.env.PORT;
const hostname = process.env.HOST_NAME;

configViewEngine(app);

app.use("/img", express.static(path.join(__dirname, "public", "img")));

app.use("/api", productRoutes);
app.use("/api/cate", cateRoutes);
app.use("/api/inv", inventoryRoutes);

app.listen(port, hostname, () => {
  console.log(`Product-service running at http://${hostname}:${port}/api`);
});
