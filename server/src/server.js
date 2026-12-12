require("dotenv").config();
const mongoose = require("mongoose");
const app = require("./app");

const { PORT = 5001, MONGO_URI = "mongodb://127.0.0.1:27017/expense_tracker" } =
  process.env;

mongoose
  .connect(MONGO_URI)
  .then(() => app.listen(PORT, () => console.log(`API listening on :${PORT}`)))
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });
