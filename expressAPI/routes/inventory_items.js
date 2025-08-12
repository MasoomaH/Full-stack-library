// routes/inventory_items.js

const express = require("express");
const router = express.Router();

module.exports = (pool) => {
  // GET all inventory items with joined user, dealer, and book details
  router.get("/", async (req, res) => {
    try {
      const query = `
        SELECT 
          i.*,
          json_build_object(
            'UserID', u.UserID,
            'Name', u.Name,
            'Role', u.Role,
            'Password', u.Password
          ) AS user,
          json_build_object(
            'DealerID', d.DealerID,
            'Name', d.Name,
            'Organization', d.Organization,
            'Contact', d.Contact,
            'Specialization', d.Specialization,
            'Reputation', d.Reputation
          ) AS dealer,
          json_build_object(
            'ItemID', b.ItemID,
            'Title', b.Title,
            'Author', b.Author,
            'Edition', b.Edition,
            'Condition', b.Condition,
            'Genre', b.Genre,
            'Era', b.Era,
            'Category', b.Category
          ) AS book_details
        FROM Inventory_Item i
        LEFT JOIN "User" u ON i.UserID = u.UserID
        LEFT JOIN Dealer d ON i.DealerID = d.DealerID
        LEFT JOIN Book b ON i.ItemID = b.ItemID
        ORDER BY i.ItemID;
      `;
      const result = await pool.query(query);
      res.json(result.rows);
    } catch (err) {
      console.error("Error executing query", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // GET a single inventory item by ID with joined user, dealer, and book details
  router.get("/:id", async (req, res) => {
    const { id } = req.params;
    try {
      const query = `
        SELECT 
          i.*,
          json_build_object(
            'UserID', u.UserID,
            'Name', u.Name,
            'Role', u.Role,
            'Password', u.Password
          ) AS user,
          json_build_object(
            'DealerID', d.DealerID,
            'Name', d.Name,
            'Organization', d.Organization,
            'Contact', d.Contact,
            'Specialization', d.Specialization,
            'Reputation', d.Reputation
          ) AS dealer,
          json_build_object(
            'ItemID', b.ItemID,
            'Title', b.Title,
            'Author', b.Author,
            'Edition', b.Edition,
            'Condition', b.Condition,
            'Genre', b.Genre,
            'Era', b.Era,
            'Category', b.Category
          ) AS book_details
        FROM Inventory_Item i
        LEFT JOIN "User" u ON i.UserID = u.UserID
        LEFT JOIN Dealer d ON i.DealerID = d.DealerID
        LEFT JOIN Book b ON i.ItemID = b.ItemID
        WHERE i.ItemID = $1;
      `;
      const result = await pool.query(query, [id]);
      if (result.rows.length === 0) {
        return res.status(404).json({ error: "Inventory item not found" });
      }
      res.json(result.rows[0]);
    } catch (err) {
      console.error("Error executing query", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Create a new inventory item (remains unchanged)
  router.post("/", async (req, res) => {
    const { UserID, DealerID, Category, Quantity, CostPrice, Status } =
      req.body;
    // Ensure required fields are provided
    if (!Category || Quantity === undefined) {
      return res
        .status(400)
        .json({ error: "Category and Quantity are required fields" });
    }

    try {
      const result = await pool.query(
        `INSERT INTO Inventory_Item (UserID, DealerID, Category, Quantity, CostPrice, Status)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING *`,
        [UserID, DealerID, Category, Quantity, CostPrice, Status]
      );
      res.status(201).json(result.rows[0]);
    } catch (err) {
      console.error("Error executing query", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // PATCH route to update only the quantity of an inventory item
  router.patch("/:id", async (req, res) => {
    const { id } = req.params;
    const { Quantity } = req.body;

    // Validate the request
    if (Quantity === undefined) {
      return res.status(400).json({ error: "Quantity is required" });
    }

    try {
      const result = await pool.query(
        "UPDATE Inventory_Item SET Quantity = $1 WHERE ItemID = $2 RETURNING *",
        [Quantity, id]
      );
      if (result.rows.length === 0) {
        return res.status(404).json({ error: "Inventory item not found" });
      }
      res.json(result.rows[0]);
    } catch (err) {
      console.error("Error updating quantity", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // DELETE route to delete an inventory item.
  // It first deletes the associated book record (if exists), then deletes the inventory item.
  router.delete("/:id", async (req, res) => {
    const { id } = req.params;
    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      // Delete associated book record first and capture the result.
      const bookResult = await client.query(
        "DELETE FROM Book WHERE ItemID = $1 RETURNING *",
        [id]
      );
      console.log(
        "Book deletion result:",
        bookResult.rowCount,
        bookResult.rows
      );

      // Delete the inventory item
      const invResult = await client.query(
        "DELETE FROM Inventory_Item WHERE ItemID = $1 RETURNING *",
        [id]
      );
      if (invResult.rows.length === 0) {
        await client.query("ROLLBACK");
        return res.status(404).json({ error: "Inventory item not found" });
      }
      await client.query("COMMIT");
      res.json({
        message: "Inventory item and associated book deleted successfully",
        inventory: invResult.rows[0],
        bookDeletedCount: bookResult.rowCount,
      });
    } catch (err) {
      await client.query("ROLLBACK");
      console.error("Error deleting inventory and book", err);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      client.release();
    }
  });

  return router;
};

module.exports = module.exports;
