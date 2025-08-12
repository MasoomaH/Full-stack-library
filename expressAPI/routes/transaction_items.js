// routes/transaction_items.js

const express = require("express");
const router = express.Router();

module.exports = (pool) => {
  // GET all transaction items
  router.get("/", async (req, res) => {
    try {
      const result = await pool.query(
        'SELECT * FROM "Transaction_Item" ORDER BY TransactionID, ItemID'
      );
      res.json(result.rows);
    } catch (err) {
      console.error("Error executing query", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // GET a specific transaction item by TransactionID and ItemID
  router.get("/:transactionId/:itemId", async (req, res) => {
    const { transactionId, itemId } = req.params;
    try {
      const result = await pool.query(
        "SELECT * FROM Transaction_Item WHERE TransactionID = $1 AND ItemID = $2",
        [transactionId, itemId]
      );
      if (result.rows.length === 0) {
        return res.status(404).json({ error: "Transaction item not found" });
      }
      res.json(result.rows[0]);
    } catch (err) {
      console.error("Error executing query", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Create a new transaction item
  router.post("/", async (req, res) => {
    const { TransactionID, ItemID, Category, SalePrice, Quantity } = req.body;
    if (!TransactionID || !ItemID || SalePrice === undefined) {
      return res.status(400).json({
        error: "TransactionID, ItemID, and SalePrice are required fields",
      });
    }

    try {
      const result = await pool.query(
        `INSERT INTO Transaction_Item (TransactionID, ItemID, Category, SalePrice, Quantity)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [TransactionID, ItemID, Category, SalePrice, Quantity]
      );
      res.status(201).json(result.rows[0]);
    } catch (err) {
      console.error("Error executing query", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  return router;
};
