// routes/customers.js


const express = require("express");
const router = express.Router();

module.exports = (pool) => {
  // Get all customers
  router.get("/", async (req, res) => {
    try {
      const result = await pool.query(
        "SELECT * FROM Customer ORDER BY CustomerID"
      );
      res.json(result.rows);
    } catch (err) {
      console.error("Error executing query", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Get customer by ID
  router.get("/:id", async (req, res) => {
    const { id } = req.params;
    try {
      const result = await pool.query(
        "SELECT * FROM Customer WHERE CustomerID = $1",
        [id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: "Customer not found" });
      }

      res.json(result.rows[0]);
    } catch (err) {
      console.error("Error executing query", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Create new customer
  router.post("/", async (req, res) => {
    const { Name, Email, Phone, Address, CollectorType, Preference, Loyalty } =
      req.body;

    if (!Name || !Email) {
      return res
        .status(400)
        .json({ error: "Name and Email are required fields" });
    }

    try {
      const result = await pool.query(
        "INSERT INTO Customer (Name, Email, Phone, Address, CollectorType, Preference, Loyalty) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *",
        [Name, Email, Phone, Address, CollectorType, Preference, Loyalty]
      );

      res.status(201).json(result.rows[0]);
    } catch (err) {
      if (err.code === "23505") {
        // Unique violation
        return res.status(400).json({ error: "Email already exists" });
      }
      console.error("Error executing query", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Update customer
  router.put("/:id", async (req, res) => {
    const { id } = req.params;
    const { Name, Email, Phone, Address, CollectorType, Preference, Loyalty } =
      req.body;

    if (!Name || !Email) {
      return res
        .status(400)
        .json({ error: "Name and Email are required fields" });
    }

    try {
      const result = await pool.query(
        "UPDATE Customer SET Name = $1, Email = $2, Phone = $3, Address = $4, CollectorType = $5, Preference = $6, Loyalty = $7 WHERE CustomerID = $8 RETURNING *",
        [Name, Email, Phone, Address, CollectorType, Preference, Loyalty, id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: "Customer not found" });
      }

      res.json(result.rows[0]);
    } catch (err) {
      if (err.code === "23505") {
        // Unique violation
        return res.status(400).json({ error: "Email already exists" });
      }
      console.error("Error executing query", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Delete customer
  router.delete("/:id", async (req, res) => {
    const { id } = req.params;

    try {
      // First check if there are dependent transactions
      const checkResult = await pool.query(
        "SELECT COUNT(*) FROM Transaction WHERE CustomerID = $1",
        [id]
      );
      if (parseInt(checkResult.rows[0].count) > 0) {
        return res.status(400).json({
          error: "Cannot delete customer with associated transactions",
        });
      }

      const result = await pool.query(
        "DELETE FROM Customer WHERE CustomerID = $1 RETURNING *",
        [id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: "Customer not found" });
      }

      res.json({
        message: "Customer deleted successfully",
        customer: result.rows[0],
      });
    } catch (err) {
      console.error("Error executing query", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Get customer transactions
  router.get("/:id/transactions", async (req, res) => {
    const { id } = req.params;

    try {
      const result = await pool.query(
        "SELECT t.* FROM Transaction t WHERE t.CustomerID = $1 ORDER BY t.Date DESC",
        [id]
      );

      res.json(result.rows);
    } catch (err) {
      console.error("Error executing query", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  return router;
};
