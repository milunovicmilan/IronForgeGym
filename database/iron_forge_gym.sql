-- MySQL dump 10.13  Distrib 8.0.19, for Win64 (x86_64)
--
-- Host: localhost    Database: iron_forge_gym
-- ------------------------------------------------------
-- Server version	5.5.5-10.4.32-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `bookings`
--

DROP TABLE IF EXISTS `bookings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bookings` (
  `booking_id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) DEFAULT NULL,
  `class_id` int(11) DEFAULT NULL,
  `booking_date` datetime DEFAULT current_timestamp(),
  `status` enum('booked','cancelled') DEFAULT 'booked',
  PRIMARY KEY (`booking_id`),
  KEY `user_id` (`user_id`),
  KEY `class_id` (`class_id`),
  CONSTRAINT `bookings_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
  CONSTRAINT `bookings_ibfk_2` FOREIGN KEY (`class_id`) REFERENCES `classes` (`class_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bookings`
--

LOCK TABLES `bookings` WRITE;
/*!40000 ALTER TABLE `bookings` DISABLE KEYS */;
/*!40000 ALTER TABLE `bookings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `category_id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  PRIMARY KEY (`category_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `classes`
--

DROP TABLE IF EXISTS `classes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `classes` (
  `class_id` int(11) NOT NULL AUTO_INCREMENT,
  `title` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `category_id` int(11) DEFAULT NULL,
  `trainer_id` int(11) DEFAULT NULL,
  `schedule_time` datetime DEFAULT NULL,
  `capacity` int(11) DEFAULT 20,
  `image` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`class_id`),
  KEY `category_id` (`category_id`),
  KEY `trainer_id` (`trainer_id`),
  CONSTRAINT `classes_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `categories` (`category_id`) ON DELETE SET NULL,
  CONSTRAINT `classes_ibfk_2` FOREIGN KEY (`trainer_id`) REFERENCES `trainers` (`trainer_id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `classes`
--

LOCK TABLES `classes` WRITE;
/*!40000 ALTER TABLE `classes` DISABLE KEYS */;
/*!40000 ALTER TABLE `classes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `memberships`
--

DROP TABLE IF EXISTS `memberships`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `memberships` (
  `membership_id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `price` decimal(10,2) NOT NULL,
  `duration_months` int(11) DEFAULT 1,
  PRIMARY KEY (`membership_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `memberships`
--

LOCK TABLES `memberships` WRITE;
/*!40000 ALTER TABLE `memberships` DISABLE KEYS */;
/*!40000 ALTER TABLE `memberships` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `trainers`
--

DROP TABLE IF EXISTS `trainers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `trainers` (
  `trainer_id` int(11) NOT NULL AUTO_INCREMENT,
  `full_name` varchar(100) NOT NULL,
  `specialization` varchar(100) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `experience_years` int(11) DEFAULT 0,
  `image` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`trainer_id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `trainers`
--

LOCK TABLES `trainers` WRITE;
/*!40000 ALTER TABLE `trainers` DISABLE KEYS */;
/*!40000 ALTER TABLE `trainers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_memberships`
--

DROP TABLE IF EXISTS `user_memberships`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_memberships` (
  `user_membership_id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) DEFAULT NULL,
  `membership_id` int(11) DEFAULT NULL,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  PRIMARY KEY (`user_membership_id`),
  KEY `user_id` (`user_id`),
  KEY `membership_id` (`membership_id`),
  CONSTRAINT `user_memberships_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
  CONSTRAINT `user_memberships_ibfk_2` FOREIGN KEY (`membership_id`) REFERENCES `memberships` (`membership_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_memberships`
--

LOCK TABLES `user_memberships` WRITE;
/*!40000 ALTER TABLE `user_memberships` DISABLE KEYS */;
/*!40000 ALTER TABLE `user_memberships` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `user_id` int(11) NOT NULL AUTO_INCREMENT,
  `full_name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('user','admin') DEFAULT 'user',
  `join_date` date DEFAULT NULL,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'iron_forge_gym'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-10-31 21:13:22


-- Fictional development data.
-- Import into an empty disposable database.

INSERT INTO users
(user_id, full_name, email, password_hash, role, join_date)
VALUES
(1, 'Demo Admin', 'admin@ironforge.example',
'$2y$10$rpiUBX/SkUEeMR5/tM2IQO39rP3lxTN140.8G01PBV6W8eexX7TvS',
'admin', '2026-10-01'),
(2, 'Demo Member', 'member@ironforge.example',
'$2y$10$rpiUBX/SkUEeMR5/tM2IQO39rP3lxTN140.8G01PBV6W8eexX7TvS',
'user', '2026-10-02');

INSERT INTO categories
(category_id, name, description)
VALUES
(1, 'Strength', 'Strength training with free weights and kettlebells'),
(2, 'Cardio', 'Cardiovascular fitness and endurance'),
(3, 'Combat', 'Boxing and martial arts conditioning'),
(4, 'Flexibility', 'Yoga, stretching and mobility');

INSERT INTO trainers
(trainer_id, full_name, specialization, phone, email, experience_years, image)
VALUES
(1, 'Mike Johnson', 'Strength Coach', '+387 61 100 001', 'mike.johnson@ironforge.example', 10, 'MikeJohnson.jpg'),
(2, 'Sarah Williams', 'Yoga Instructor', '+387 61 100 002', 'sarah.williams@ironforge.example', 7, 'SarahWilliams.jpg'),
(3, 'David Martinez', 'Boxing Coach', '+387 61 100 003', 'david.martinez@ironforge.example', 8, 'DavidMartinez.jpg'),
(4, 'Emma Thompson', 'Cycling Instructor', '+387 61 100 004', 'emma.thompson@ironforge.example', 5, 'EmmaThompson.jpg'),
(5, 'James Anderson', 'CrossFit Coach', '+387 61 100 005', 'james.anderson@ironforge.example', 9, 'JamesAnderson.jpg'),
(6, 'Lisa Chen', 'Nutrition Coach', '+387 61 100 006', 'lisa.chen@ironforge.example', 6, 'LisaChen.jpg');

INSERT INTO memberships
(membership_id, name, description, price, duration_months)
VALUES
(1, 'Basic', 'Gym access\nStandard equipment\nLocker room\nGroup classes\nFree WiFi', 39.00, 1),
(2, 'Premium', 'All Basic features\nPersonal trainer (2x/month)\nNutrition plan\nPriority booking\nGuest passes (2x/month)', 79.00, 1),
(3, 'VIP', 'All Premium features\nUnlimited personal training\nPrivate locker\nSpa & sauna access\nUnlimited guest passes', 129.00, 1);

INSERT INTO classes
(class_id, title, description, category_id,
 trainer_id, schedule_time, capacity, image)
VALUES
(1, 'Weightlifting', 'Build muscle mass and increase strength with professional guidance.', 1,
 1, DATE_ADD(DATE(NOW()), INTERVAL '2 17' DAY_HOUR), 15, 'weightlifters.jpg'),
(2, 'Kettlebell Power', 'Dynamic full-body workout using kettlebells for strength and endurance.', 1,
 5, DATE_ADD(DATE(NOW()), INTERVAL '3 18' DAY_HOUR), 12, 'kettlebellpower.jpg'),
(3, 'Indoor Cycling', 'High-intensity cycling class with motivating music and great energy.', 2,
 4, DATE_ADD(DATE(NOW()), INTERVAL '4 8' DAY_HOUR), 20, 'indoorcycling.jpg'),
(4, 'Boxing Training', 'Learn boxing techniques while getting an incredible full-body workout.', 3,
 3, DATE_ADD(DATE(NOW()), INTERVAL '5 19' DAY_HOUR), 10, 'boxingtraining.jpg'),
(5, 'Yoga & Stretch', 'Improve flexibility, balance, and mental clarity through yoga practice.', 4,
 2, DATE_ADD(DATE(NOW()), INTERVAL '6 9' DAY_HOUR), 18, 'yogaandstretch.jpg');

INSERT INTO bookings
(booking_id, user_id, class_id, status)
VALUES (1, 2, 1, 'booked');

INSERT INTO user_memberships
(user_membership_id, user_id, membership_id, start_date, end_date)
VALUES
(1, 2, 2, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 1 MONTH));
