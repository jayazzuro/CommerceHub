const cors = require("cors");
const configViewEngine = (app) => {
  app.use(cors());
};

module.exports = configViewEngine;
