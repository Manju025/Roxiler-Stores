require("dotenv").config({ quiet: true });

const express = require("express");
const cors = require("cors");

const testRoutes = require("./routes/testRoutes");
const authRoutes = require("./routes/authRoutes");
const storeRoutes = require("./routes/storeRoutes");
const adminRoutes = require("./routes/adminRoutes");
const storeOwnerRoutes = require("./routes/storeOwnerRoutes");
const { errorHandler } = require("./middlewares/errorHandler");

const app = express();
const defaultPort = Number(process.env.PORT || 5000);

app.use(cors());
app.use(express.json());

app.get("/", (_request, response) => {
  response.json({
    message: "Roxiler backend is running.",
  });
});

app.use("/api/test", testRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/stores", storeRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/store-owner", storeOwnerRoutes);

app.use((_request, response) => {
  response.status(404).json({
    message: "Route not found.",
  });
});

app.use(errorHandler);

const startServer = (port = defaultPort) =>
  app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });

if (require.main === module) {
  startServer();
}

module.exports = {
  app,
  startServer,
};
