// routes/auth.js

const express = require("express");
const router = express.Router();

module.exports = (pool) => {
  // POST /login - very simple login functionality
  router.post("/login", async (req, res) => {
    const { Name, Password } = req.body;

    // Validate input
    if (!Name || !Password) {
      return res.status(400).json({ error: "Name and Password are required" });
    }

    try {
      // Query the "User" table for matching credentials
      const result = await pool.query(
        'SELECT * FROM "User" WHERE Name = $1 AND Password = $2',
        [Name, Password]
      );

      if (result.rows.length === 0) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      // Successful login: return user details (omit password for security)
      const user = result.rows[0];
      delete user.password; // remove the password before sending response

      res.json({ message: "Login successful", user });
    } catch (err) {
      console.error("Error executing login query", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  return router;
};
