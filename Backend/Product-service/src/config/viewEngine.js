const path = require("path");
const express = require("express");
const cors = require("cors");
const configViewEngine = (app) => {
  app.set("views", path.join("./src", "views"));
  app.use(
    cors({
      origin: "*",
      methods: ["GET", "POST", "PUT", "DELETE"],
      allowedHeaders: ["Content-Type", "Authorization"],
    })
  );

  app.use("/img", express.static(path.join(__dirname, "../public/img")));

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
};

module.exports = configViewEngine;
