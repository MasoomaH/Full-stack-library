-- Create database (run this separately if needed)
-- CREATE DATABASE collectibles_marketplace;

-- Connect to the database
-- \c collectibles_marketplace

-- Drop tables if they exist to avoid conflicts (in reverse order of dependencies)
DROP TABLE IF EXISTS MarketPrice;
DROP TABLE IF EXISTS Transaction_Item;
DROP TABLE IF EXISTS Transaction;
DROP TABLE IF EXISTS Periodicals;
DROP TABLE IF EXISTS Map;
DROP TABLE IF EXISTS Book;
DROP TABLE IF EXISTS Inventory_Item;
DROP TABLE IF EXISTS User;
DROP TABLE IF EXISTS Dealer;
DROP TABLE IF EXISTS Customer;

-- Create Customer table
CREATE TABLE Customer (
    CustomerID SERIAL PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Email VARCHAR(100) UNIQUE NOT NULL,
    Phone VARCHAR(20),
    Address TEXT,
    CollectorType VARCHAR(50),
    Preference TEXT,
    Loyalty VARCHAR(20)
);

-- Create Dealer table
CREATE TABLE Dealer (
    DealerID SERIAL PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Organization VARCHAR(100),
    Contact VARCHAR(100),
    Specialization VARCHAR(100),
    Reputation INTEGER
);

-- Create User table
CREATE TABLE "User" (
    UserID SERIAL PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Role VARCHAR(50) NOT NULL,
    Password VARCHAR(255) NOT NULL
);

-- Create Inventory_Item table
CREATE TABLE Inventory_Item (
    ItemID SERIAL PRIMARY KEY,
    UserID INTEGER REFERENCES "User"(UserID),
    DealerID INTEGER REFERENCES Dealer(DealerID),
    Category VARCHAR(50) NOT NULL,
    Quantity INTEGER NOT NULL DEFAULT 0,
    CostPrice DECIMAL(10, 2),
    Status VARCHAR(20) DEFAULT 'Available'
);

-- Create Book table (inherits from Inventory_Item)
CREATE TABLE Book (
    ItemID INTEGER PRIMARY KEY REFERENCES Inventory_Item(ItemID),
    Title VARCHAR(255) NOT NULL,
    Author VARCHAR(100),
    Edition VARCHAR(50),
    Condition VARCHAR(50),
    Genre VARCHAR(50),
    Era VARCHAR(50),
    Category VARCHAR(50)
);

-- Create Map table (inherits from Inventory_Item)
CREATE TABLE Map (
    ItemID INTEGER PRIMARY KEY REFERENCES Inventory_Item(ItemID),
    Title VARCHAR(255) NOT NULL,
    Region VARCHAR(100),
    Era VARCHAR(50),
    Type VARCHAR(50),
    Category VARCHAR(50)
);

-- Create Periodicals table (inherits from Inventory_Item)
CREATE TABLE Periodicals (
    ItemID INTEGER PRIMARY KEY REFERENCES Inventory_Item(ItemID),
    PublicationName VARCHAR(255) NOT NULL,
    IssueDate DATE,
    Topic VARCHAR(100),
    Category VARCHAR(50)
);

-- Create Transaction table
CREATE TABLE Transaction (
    TransactionID SERIAL PRIMARY KEY,
    CustomerID INTEGER REFERENCES Customer(CustomerID),
    UserID INTEGER REFERENCES "User"(UserID),
    Date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    TotalPrice DECIMAL(10, 2) NOT NULL,
    PaymentMethod VARCHAR(50)
);

-- Create Transaction_Item table (junction table for Transaction and Inventory_Item)
CREATE TABLE Transaction_Item (
    TransactionID INTEGER REFERENCES Transaction(TransactionID),
    ItemID INTEGER REFERENCES Inventory_Item(ItemID),
    Category VARCHAR(50),
    SalePrice DECIMAL(10, 2) NOT NULL,
    Quantity INTEGER NOT NULL DEFAULT 1,
    PRIMARY KEY (TransactionID, ItemID)
);

-- Create MarketPrice table
CREATE TABLE MarketPrice (
    MarketPriceID SERIAL PRIMARY KEY,
    ItemID INTEGER REFERENCES Inventory_Item(ItemID),
    MarketPrice DECIMAL(10, 2) NOT NULL,
    Date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add indexes to improve query performance
CREATE INDEX idx_inventory_item_userid ON Inventory_Item(UserID);
CREATE INDEX idx_inventory_item_dealerid ON Inventory_Item(DealerID);
CREATE INDEX idx_transaction_customerid ON Transaction(CustomerID);
CREATE INDEX idx_transaction_userid ON Transaction(UserID);
CREATE INDEX idx_transaction_item_transactionid ON Transaction_Item(TransactionID);
CREATE INDEX idx_transaction_item_itemid ON Transaction_Item(ItemID);
CREATE INDEX idx_marketprice_itemid ON MarketPrice(ItemID);

