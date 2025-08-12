// routes/market_prices.js

const express = require("express");
const router = express.Router();

module.exports = (pool) => {
  // GET all market prices
  router.get("/", async (req, res) => {
    try {
      const result = await pool.query(
        "SELECT * FROM MarketPrice ORDER BY MarketPriceID"
      );
      res.json(result.rows);
    } catch (err) {
      console.error("Error executing query", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // GET a market price record by ID
  router.get("/:id", async (req, res) => {
    const { id } = req.params;
    try {
      const result = await pool.query(
        "SELECT * FROM MarketPrice WHERE MarketPriceID = $1",
        [id]
      );
      if (result.rows.length === 0) {
        return res.status(404).json({ error: "Market price record not found" });
      }
      res.json(result.rows[0]);
    } catch (err) {
      console.error("Error executing query", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Create a new market price record
  router.post("/", async (req, res) => {
    const { ItemID, MarketPrice, Date } = req.body;
    if (!ItemID || MarketPrice === undefined) {
      return res
        .status(400)
        .json({ error: "ItemID and MarketPrice are required fields" });
    }

    try {
      const result = await pool.query(
        `INSERT INTO MarketPrice (ItemID, MarketPrice, Date)
         VALUES ($1, $2, COALESCE($3, CURRENT_TIMESTAMP))
         RETURNING *`,
        [ItemID, MarketPrice, Date]
      );
      res.status(201).json(result.rows[0]);
    } catch (err) {
      console.error("Error executing query", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  return router;
};
