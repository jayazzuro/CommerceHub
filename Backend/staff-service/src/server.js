require("dotenv").config();
const express = require("express");
const configViewEngine = require("./config/viewEngine.js");
const staffRoutes = require("./routes/staff.routes.js");
const path = require("path");

const app = express();
const port = process.env.PORT;
const hostname = process.env.HOST_NAME;

configViewEngine(app);
app.use("/img", express.static(path.join(__dirname, "public", "img")));

app.use("/api", staffRoutes);
app.listen(port, hostname, () => {
  console.log(`Staff-service running at http://${hostname}:${port}/api`);
});
