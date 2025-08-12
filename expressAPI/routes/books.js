// routes/books.js

const express = require("express");
const router = express.Router();

module.exports = (pool) => {
  // Get all books
  router.get("/", async (req, res) => {
    try {
      const result = await pool.query("SELECT * FROM Book ORDER BY ItemID");
      res.json(result.rows);
    } catch (err) {
      console.error("Error executing query", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Create a new book
  router.post("/", async (req, res) => {
    const { ItemID, Title, Author, Edition, Condition, Genre, Era, Category } =
      req.body;

    // Validate required fields
    if (!ItemID || !Title) {
      return res
        .status(400)
        .json({ error: "ItemID and Title are required fields" });
    }

    try {
      const result = await pool.query(
        `INSERT INTO Book (ItemID, Title, Author, Edition, Condition, Genre, Era, Category)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING *`,
        [ItemID, Title, Author, Edition, Condition, Genre, Era, Category]
      );
      res.status(201).json(result.rows[0]);
    } catch (err) {
      console.error("Error executing query", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  return router;
};
