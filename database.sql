create database olx;
use olx;

-- First, create the database tables
-- Run these SQL commands in your MySQL database

-- Users table
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  rating DECIMAL(2,1) DEFAULT 5.0,
  reviews INT DEFAULT 0,
  items_shared INT DEFAULT 0,
  items_borrowed INT DEFAULT 0,
  bio TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Items table
CREATE TABLE items (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(50) NOT NULL,
  `condition` VARCHAR(50) NOT NULL,
  status VARCHAR(20) DEFAULT 'available',
  owner_id INT NOT NULL,
  owner_email VARCHAR(255) NOT NULL,
  owner_name VARCHAR(255) NOT NULL,
  owner_rating DECIMAL(2,1) DEFAULT 5.0,
  owner_rating_count INT DEFAULT 0,
  image VARCHAR(255) DEFAULT 'bg-primary/10',
  borrowed_by INT,
  borrowed_at TIMESTAMP NULL,
  return_by TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_owner_id (owner_id),
  INDEX idx_status (status),
  INDEX idx_category (category)
);
ALTER TABLE items
CHANGE COLUMN conditions `condition` VARCHAR(255) NOT NULL;
-- Requests table
CREATE TABLE requests (
  id INT PRIMARY KEY AUTO_INCREMENT,
  item_id INT NOT NULL,
  item_name VARCHAR(255) NOT NULL,
  requester_id INT NOT NULL,
  requester_name VARCHAR(255) NOT NULL,
  requester_email VARCHAR(255) NOT NULL,
  owner_id INT NOT NULL,
  owner_name VARCHAR(255) NOT NULL,
  owner_email VARCHAR(255) NOT NULL,
  status VARCHAR(20) DEFAULT 'pending',
  rating INT DEFAULT 0,
  approved_at TIMESTAMP NULL,
  completed_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE,
  FOREIGN KEY (requester_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_owner_id (owner_id),
  INDEX idx_requester_id (requester_id),
  INDEX idx_status (status)
);

CREATE USER 'user'@'localhost' IDENTIFIED BY '8894';
GRANT ALL PRIVILEGES ON *.* TO 'user'@'localhost' WITH GRANT OPTION;

FLUSH PRIVILEGES;
ALTER TABLE items
  ADD COLUMN price DECIMAL(10, 2) NULL;