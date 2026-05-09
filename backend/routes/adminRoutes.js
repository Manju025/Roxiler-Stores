const express = require("express");
const {
  getDashboard,
  listUsers,
  addUser,
  listStores,
  addStore,
  listRatings,
} = require("../controllers/adminController");

const router = express.Router();

router.get("/dashboard", getDashboard);
router.get("/users", listUsers);
router.post("/users", addUser);
router.get("/stores", listStores);
router.post("/stores", addStore);
router.get("/ratings", listRatings);

module.exports = router;
