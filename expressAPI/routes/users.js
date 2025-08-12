// routes/users.js

const express = require("express");
const router = express.Router();

module.exports = (pool) => {
  // GET all users
  router.get("/", async (req, res) => {
    try {
      const result = await pool.query('SELECT * FROM "User" ORDER BY UserID');
      res.json(result.rows);
    } catch (err) {
      console.error("Error executing query", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // GET a user by ID
  router.get("/:id", async (req, res) => {
    const { id } = req.params;
    try {
      const result = await pool.query(
        'SELECT * FROM "User" WHERE UserID = $1',
        [id]
      );
      if (result.rows.length === 0) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(result.rows[0]);
    } catch (err) {
      console.error("Error executing query", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Create a new user
  router.post("/", async (req, res) => {
    const { Name, Role, Password } = req.body;
    if (!Name || !Role || !Password) {
      return res
        .status(400)
        .json({ error: "Name, Role, and Password are required fields" });
    }

    try {
      const result = await pool.query(
        `INSERT INTO "User" (Name, Role, Password)
         VALUES ($1, $2, $3)
         RETURNING *`,
        [Name, Role, Password]
      );
      res.status(201).json(result.rows[0]);
    } catch (err) {
      console.error("Error executing query", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Update a user by ID (for updating password, role, etc.)
  router.put("/:id", async (req, res) => {
    const { id } = req.params;
    const { Name, Role, Password } = req.body;

    // Ensure at least one field is provided for update
    if (!Name && !Role && !Password) {
      return res.status(400).json({
        error:
          "At least one field (Name, Role, or Password) must be provided for update.",
      });
    }

    // Build dynamic SET clause for update
    const fields = [];
    const values = [];
    let query = 'UPDATE "User" SET ';

    if (Name) {
      fields.push("Name");
      values.push(Name);
    }
    if (Role) {
      fields.push("Role");
      values.push(Role);
    }
    if (Password) {
      fields.push("Password");
      values.push(Password);
    }

    // Create SET clause e.g. "Name = $1, Role = $2, ..."
    const setClause = fields
      .map((field, idx) => `${field} = $${idx + 1}`)
      .join(", ");
    query += setClause;
    values.push(id); // UserID will be the next placeholder
    query += ` WHERE UserID = $${values.length} RETURNING *`;

    try {
      const result = await pool.query(query, values);
      if (result.rows.length === 0) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(result.rows[0]);
    } catch (err) {
      console.error("Error executing update query", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Delete a user by ID
  router.delete("/:id", async (req, res) => {
    const { id } = req.params;
    try {
      const result = await pool.query(
        'DELETE FROM "User" WHERE UserID = $1 RETURNING *',
        [id]
      );
      if (result.rows.length === 0) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json({ message: "User deleted successfully", user: result.rows[0] });
    } catch (err) {
      console.error("Error executing delete query", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  return router;
};
