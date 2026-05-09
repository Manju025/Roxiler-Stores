const express = require("express");
const {
  getDashboard,
  listRatings,
} = require("../controllers/storeOwnerController");

const router = express.Router();

router.get("/dashboard", getDashboard);
router.get("/ratings", listRatings);

module.exports = router;
