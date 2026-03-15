const { verifyToken } = require("../middlewares/verifyToken");
const express = require("express");
const controller = require("../controller/store.controller");
const router = express.Router();

router.get("/StoreByOwner/:owner_id", verifyToken, controller.getStoreByOwner);
router.put("/LockstoreByOwner", verifyToken, controller.lockStoresByOwner);
router.get("/StoreStatus/:id_store", controller.getStoreStatusById);
router.post("/create", controller.createStore);

module.exports = router;
