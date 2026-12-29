CREATE DATABASE IF NOT EXISTS student_management;
USE student_management;

CREATE TABLE IF NOT EXISTS students (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  phone VARCHAR(25),
  course VARCHAR(100) NOT NULL,
  year_of_study TINYINT NOT NULL,
  address VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_year CHECK (year_of_study BETWEEN 1 AND 6)
);

INSERT IGNORE INTO students (full_name,email,phone,course,year_of_study,address) VALUES
('Rahul Sharma','rahul@example.com','9876543210','Computer Science',3,'Ranchi'),
('Priya Das','priya@example.com','9876543211','Information Technology',2,'Jamshedpur'),
('Aman Kumar','aman@example.com','9876543212','Mechanical Engineering',4,'Patna');
