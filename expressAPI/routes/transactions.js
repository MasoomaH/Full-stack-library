// routes/transactions.js

const express = require("express");
const router = express.Router();

module.exports = (pool) => {
  // GET all transactions with full associated data
  router.get("/", async (req, res) => {
    try {
      const query = `
        SELECT 
          t.*,
          json_build_object(
            'CustomerID', c.CustomerID,
            'Name', c.Name,
            'Email', c.Email,
            'Phone', c.Phone,
            'Address', c.Address,
            'CollectorType', c.CollectorType,
            'Preference', c.Preference,
            'Loyalty', c.Loyalty
          ) AS customer,
          json_build_object(
            'UserID', u.UserID,
            'Name', u.Name,
            'Role', u.Role,
            'Password', u.Password
          ) AS "user"
        FROM "Transaction" t
        JOIN Customer c ON t.CustomerID = c.CustomerID
        JOIN "User" u ON t.UserID = u.UserID;
      `;
      const result = await pool.query(query);
      res.json(result.rows);
    } catch (err) {
      console.error("Error executing query", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // GET a transaction by ID with full associated data
  router.get("/:id", async (req, res) => {
    const { id } = req.params;
    try {
      const query = `
        SELECT 
          t.*,
          json_build_object(
            'CustomerID', c.CustomerID,
            'Name', c.Name,
            'Email', c.Email,
            'Phone', c.Phone,
            'Address', c.Address,
            'CollectorType', c.CollectorType,
            'Preference', c.Preference,
            'Loyalty', c.Loyalty
          ) AS customer,
          json_build_object(
            'UserID', u.UserID,
            'Name', u.Name,
            'Role', u.Role,
            'Password', u.Password
          ) AS "user"
        FROM "Transaction" t
        JOIN Customer c ON t.CustomerID = c.CustomerID
        JOIN "User" u ON t.UserID = u.UserID
        WHERE t.TransactionID = $1;
      `;
      const result = await pool.query(query, [id]);
      if (result.rows.length === 0) {
        return res.status(404).json({ error: "Transaction not found" });
      }
      res.json(result.rows[0]);
    } catch (err) {
      console.error("Error executing query", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Create a new transaction
  router.post("/", async (req, res) => {
    const { CustomerID, UserID, TotalPrice, PaymentMethod } = req.body;
    if (!CustomerID || !UserID || TotalPrice === undefined) {
      return res.status(400).json({
        error: "CustomerID, UserID and TotalPrice are required fields",
      });
    }

    try {
      const result = await pool.query(
        `INSERT INTO "Transaction" (CustomerID, UserID, TotalPrice, PaymentMethod)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [CustomerID, UserID, TotalPrice, PaymentMethod]
      );
      res.status(201).json(result.rows[0]);
    } catch (err) {
      console.error("Error executing query", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  return router;
};
