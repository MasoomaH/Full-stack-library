// server.js - Main Express server file

const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");
require("dotenv").config();

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Database connection
const pool = new Pool({
  user: process.env.DB_USER || "LibraryDatabase",
  host: process.env.DB_HOST || "localhost",
  database: process.env.DB_NAME || "LibraryDatabase",
  password: process.env.DB_PASSWORD || "Database",
  port: process.env.DB_PORT || 5432,
});

// Test database connection
pool.connect((err, client, release) => {
  if (err) {
    return console.error("Error acquiring client", err.stack);
  }
  console.log("Connected to PostgreSQL database");
  release();
});

// Import routes
const customerRoutes = require("./routes/customers");
const inventoryRoutes = require("./routes/inventory_items");
const bookRoutes = require("./routes/books");
const userRoutes = require("./routes/users");
const dealerRoutes = require("./routes/dealers");
const transactionRoutes = require("./routes/transactions");
const transactionItemRoutes = require("./routes/transaction_items");
const marketPriceRoutes = require("./routes/market_prices");
const authRoutes = require("./routes/auth");

// Mount routes
app.use("/api/customers", customerRoutes(pool));
app.use("/api/inventory", inventoryRoutes(pool));
app.use("/api/books", bookRoutes(pool));
app.use("/api/users", userRoutes(pool));
app.use("/api/dealers", dealerRoutes(pool));
app.use("/api/transactions", transactionRoutes(pool));
app.use("/api/transaction-items", transactionItemRoutes(pool));
app.use("/api/market-prices", marketPriceRoutes(pool));
app.use("/api/auth", authRoutes(pool));

// Root endpoint
app.get("/", (req, res) => {
  res.send("Collectibles Marketplace API is running");
});

// Start server
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});

module.exports = app;
