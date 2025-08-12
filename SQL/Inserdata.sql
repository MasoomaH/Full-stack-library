BEGIN;

-- ====================================================
-- 1. TRUNCATE (Delete) existing data, resetting sequences
--    and cascading to dependent tables
-- ====================================================
TRUNCATE TABLE
  Transaction_Item,
  MarketPrice,
  "Transaction",
  Book,
  Map,
  Periodicals,
  Inventory_Item,
  Customer,
  Dealer,
  "User"
RESTART IDENTITY CASCADE;

-- ====================================================
-- 2. Insert new mock data in the proper order
-- ====================================================

-- 2.1 Insert Customers (no dependencies)
INSERT INTO Customer (Name, Email, Phone, Address, CollectorType, Preference, Loyalty)
VALUES 
  ('John Doe', 'john.doe@example.com', '555-1234', '123 Elm St, Springfield', 'Rare Books', 'Historical', 'Gold'),
  ('Jane Smith', 'jane.smith@example.com', '555-5678', '456 Oak Ave, Shelbyville', 'Maps and Periodicals', 'Cartography', 'Silver'),
  ('Alice Johnson', 'alice.johnson@example.com', '555-8765', '789 Pine Rd, Capital City', 'All', 'Science and History', 'Platinum');

-- 2.2 Insert Dealers (no dependencies)
INSERT INTO Dealer (Name, Organization, Contact, Specialization, Reputation)
VALUES
  ('Global Books Inc.', 'Global Books', 'contact@globalbooks.com', 'Rare Books', 85),
  ('Map Masters', 'Map Masters Co.', 'info@mapmasters.com', 'Antique Maps', 90);

-- 2.3 Insert Users (referenced later by Inventory_Item and "Transaction")
INSERT INTO "User" (Name, Role, Password)
VALUES
  ('Admin User', 'Admin', 'adminpassword123'),  -- becomes userid=1
  ('Sales Clerk', 'Clerk', 'clerkpassword456'); -- becomes userid=2

-- 2.4 Insert Inventory Items (depends on "User"(userid) and Dealer(dealerid))
--    We'll assume these rows become itemid=1, itemid=2, and itemid=3, respectively.
INSERT INTO Inventory_Item (UserID, DealerID, Category, Quantity, CostPrice, Status)
VALUES (1, 1, 'Book',       10, 15.50, 'Available');

INSERT INTO Inventory_Item (UserID, DealerID, Category, Quantity, CostPrice, Status)
VALUES (2, 2, 'Map',         5, 25.00, 'Available');

INSERT INTO Inventory_Item (UserID, DealerID, Category, Quantity, CostPrice, Status)
VALUES (1, 1, 'Periodical', 20,  5.00, 'Available');

-- 2.5 Insert Specialized Data (Book, Map, Periodicals) referencing Inventory_Item
-- For the Book (itemid=1)
INSERT INTO Book (ItemID, Title, Author, Edition, Condition, Genre, Era, Category)
VALUES (1, 'The Great Gatsby', 'F. Scott Fitzgerald', '1st', 'Good', 'Fiction', '1920s', 'Literature');

-- For the Map (itemid=2)
INSERT INTO Map (ItemID, Title, Region, Era, Type, Category)
VALUES (2, 'World Map', 'Global', 'Modern', 'Political', 'Geography');

-- For the Periodical (itemid=3)
INSERT INTO Periodicals (ItemID, PublicationName, IssueDate, Topic, Category)
VALUES (3, 'National Geographic', '2025-03-01', 'Science', 'Magazine');

-- 2.6 Insert a Transaction (depends on Customer(customerid) and "User"(userid))
--     We'll assume this becomes transactionid=1
INSERT INTO "Transaction" (CustomerID, UserID, TotalPrice, PaymentMethod)
VALUES (1, 2, 100.00, 'Credit Card');

-- 2.7 Insert Transaction Items (depends on "Transaction" and Inventory_Item)
INSERT INTO Transaction_Item (TransactionID, ItemID, Category, SalePrice, Quantity)
VALUES
  (1, 1, 'Book', 20.00, 1),
  (1, 2, 'Map',  30.00, 1);

-- 2.8 Insert Market Price Data (depends on Inventory_Item)
INSERT INTO MarketPrice (ItemID, MarketPrice, Date)
VALUES
  (1, 18.00, CURRENT_TIMESTAMP),
  (2, 28.00, CURRENT_TIMESTAMP),
  (3,  4.50, CURRENT_TIMESTAMP);

COMMIT;
