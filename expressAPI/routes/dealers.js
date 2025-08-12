// routes/dealers.js

const express = require("express");
const router = express.Router();

module.exports = (pool) => {
  // GET all dealers
  router.get("/", async (req, res) => {
    try {
      const result = await pool.query("SELECT * FROM Dealer ORDER BY DealerID");
      res.json(result.rows);
    } catch (err) {
      console.error("Error executing query", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // GET a dealer by ID
  router.get("/:id", async (req, res) => {
    const { id } = req.params;
    try {
      const result = await pool.query(
        "SELECT * FROM Dealer WHERE DealerID = $1",
        [id]
      );
      if (result.rows.length === 0) {
        return res.status(404).json({ error: "Dealer not found" });
      }
      res.json(result.rows[0]);
    } catch (err) {
      console.error("Error executing query", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Create a new dealer
  router.post("/", async (req, res) => {
    const { Name, Organization, Contact, Specialization, Reputation } =
      req.body;
    if (!Name) {
      return res.status(400).json({ error: "Name is a required field" });
    }

    try {
      const result = await pool.query(
        `INSERT INTO Dealer (Name, Organization, Contact, Specialization, Reputation)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [Name, Organization, Contact, Specialization, Reputation]
      );
      res.status(201).json(result.rows[0]);
    } catch (err) {
      console.error("Error executing query", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  return router;
};
