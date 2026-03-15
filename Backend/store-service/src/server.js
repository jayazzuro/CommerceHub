require("dotenv").config();
const express = require("express");
const configViewEngine = require("./config/viewEngine.js");
const storeRoutes = require("./routes/store.routes.js");

const app = express();
const port = process.env.PORT;
const hostname = process.env.HOST_NAME;

configViewEngine(app);

app.use("/api", storeRoutes);

app.listen(port, hostname, () => {
  console.log(`Store-service running at http://${hostname}:${port}/api`);
});
