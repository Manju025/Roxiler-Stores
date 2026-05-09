const errorHandler = (error, _request, response, _next) => {
  if (error.code === "ER_DUP_ENTRY") {
    response.status(409).json({
      message: "This record already exists.",
      code: error.code,
    });
    return;
  }

  if (error.code === "ER_NO_SUCH_TABLE") {
    response.status(500).json({
      message: "One or more database tables are missing.",
      code: error.code,
    });
    return;
  }

  if (error.code === "ECONNREFUSED") {
    response.status(500).json({
      message: "Unable to connect to the database.",
      code: error.code,
    });
    return;
  }

  response.status(error.status || 500).json({
    message: error.message || "Internal server error.",
    details: error.details,
    code: error.code,
  });
};

module.exports = {
  errorHandler,
};
