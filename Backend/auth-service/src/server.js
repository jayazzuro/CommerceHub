require("dotenv").config();
const express = require("express");
const configViewEngine = require("./config/viewEngine.js");
const authRoutes = require("./routes/auth.routes.js");
const authUserRoutes = require("./routes/auth_user.routes.js");

const app = express();
const port = process.env.PORT;
const hostname = process.env.HOST_NAME;

configViewEngine(app);

app.use("/api", authRoutes);
app.use("/api/user", authUserRoutes);

app.listen(port, hostname, () => {
  console.log(`Auth-service running at http://${hostname}:${port}/api`);
});
