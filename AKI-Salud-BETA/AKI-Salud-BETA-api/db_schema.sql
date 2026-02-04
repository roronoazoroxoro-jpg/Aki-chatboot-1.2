-- SQL schema for AKI Salud (MySQL)
CREATE DATABASE IF NOT EXISTS aki_salud CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE aki_salud;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(150),
  dni VARCHAR(50),
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  telefono VARCHAR(50),
  edad INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS consultas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  texto TEXT,
  resumen TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS verificaciones (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  face_image_path VARCHAR(255),
  descriptor JSON,
  verificado TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
