-- Run this AFTER importing campuseco.sql (phpMyAdmin > campuseco > Import)

-- The form uses Normal/Urgent, so match the sample data to it
UPDATE packages SET priority = 'Normal' WHERE priority = 'Standard';

ALTER TABLE packages
  ALTER COLUMN priority SET DEFAULT 'Normal',
  ADD COLUMN weight DECIMAL(5,2) NULL AFTER tracking,
  ADD COLUMN dimensions VARCHAR(30) NULL AFTER weight,
  ADD COLUMN created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ADD COLUMN updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('Operator','Courier','Student','Faculty','Staff') NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE transit_events (
  id INT AUTO_INCREMENT PRIMARY KEY,
  package_id INT NOT NULL,
  status VARCHAR(30) NOT NULL,
  event_time TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (package_id) REFERENCES packages(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Give the 3 sample packages a starting history entry
INSERT INTO transit_events (package_id, status)
SELECT id, status FROM packages;