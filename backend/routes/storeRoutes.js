const express = require("express");
const {
  listStores,
  saveStoreRating,
} = require("../controllers/storeController");

const router = express.Router();

router.get("/", listStores);
router.patch("/:storeId/rating", saveStoreRating);

module.exports = router;
