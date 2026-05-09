const express = require("express");
const { checkDatabaseConnection } = require("../config/db");

const router = express.Router();

router.get("/", (_request, response) => {
  response.json({
    message: "Backend is running.",
  });
});

router.get("/db", async (_request, response, next) => {
  try {
    await checkDatabaseConnection();

    response.json({
      message: "Database connection is healthy.",
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
