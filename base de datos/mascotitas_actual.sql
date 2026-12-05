/*M!999999\- enable the sandbox mode */ 
-- MariaDB dump 10.19  Distrib 10.11.16-MariaDB, for Win64 (AMD64)
--
-- Host: gateway01.sa-east-1.prod.aws.tidbcloud.com    Database: mascotitas
-- ------------------------------------------------------
-- Server version	8.0.11-TiDB-v7.5.6-serverless

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `mascotitas`
--

CREATE DATABASE IF NOT EXISTS `mascotitas` /*!40100 DEFAULT CHARACTER SET utf8mb4 */;

USE `mascotitas`;

--
-- Table structure for table `categorias`
--

DROP TABLE IF EXISTS `categorias`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `categorias` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `nombre` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `estado` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`) /*T![clustered_index] NONCLUSTERED */,
  UNIQUE KEY `nombre` (`nombre`),
  UNIQUE KEY `slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci AUTO_INCREMENT=90002;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categorias`
--

LOCK TABLES `categorias` WRITE;
/*!40000 ALTER TABLE `categorias` DISABLE KEYS */;
INSERT INTO `categorias` VALUES
(1,'Perros','perros',1),
(2,'Gatos','gatos',1),
(3,'Aves','aves',1),
(4,'jugeteria prueba','jugeteria-prueba',0),
(5,'Peces','peces',1),
(6,'Otras mascotas','otras-mascotas',1),
(7,'Alimentación','comida',1),
(8,'Comida especial','especial',1),
(9,'Premios','premios',1),
(10,'Juguetería','jugueteria',1),
(11,'Adiestramiento','adiestramiento',1),
(12,'Bienestar','bienestar',1),
(13,'Eventos','eventos',1),
(14,'Accesorios de prueba','accesorios-de-prueba',1),
(60002,'conejos','conejos',1);
/*!40000 ALTER TABLE `categorias` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `detalle_pedido`
--

DROP TABLE IF EXISTS `detalle_pedido`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `detalle_pedido` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `pedido_id` bigint unsigned NOT NULL,
  `producto_id` int unsigned NOT NULL,
  `nombre_producto` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `precio_unitario` decimal(12,2) NOT NULL,
  `cantidad` int unsigned NOT NULL,
  `subtotal` decimal(12,2) NOT NULL,
  PRIMARY KEY (`id`) /*T![clustered_index] NONCLUSTERED */,
  KEY `fk_detalle_producto` (`producto_id`),
  KEY `idx_detalle_pedido` (`pedido_id`),
  CONSTRAINT `fk_detalle_pedido` FOREIGN KEY (`pedido_id`) REFERENCES `pedidos` (`id`),
  CONSTRAINT `fk_detalle_producto` FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci AUTO_INCREMENT=90002;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `detalle_pedido`
--

LOCK TABLES `detalle_pedido` WRITE;
/*!40000 ALTER TABLE `detalle_pedido` DISABLE KEYS */;
INSERT INTO `detalle_pedido` VALUES
(1,1,1,'Alimento para perro adulto',60000.00,1,60000.00),
(2,1,2,'Juguete mordedor',20000.00,1,20000.00),
(3,2,1,'Alimento para perro adulto',60000.00,1,60000.00),
(4,2,2,'Juguete mordedor',20000.00,1,20000.00),
(5,3,2,'Juguete mordedor',20000.00,1,20000.00),
(30002,30002,1,'Alimento para perro adulto',60000.00,1,60000.00),
(30004,30002,60002,'Arnés ajustable acolchado',42000.00,1,42000.00),
(60002,60002,60002,'Arnés ajustable acolchado',42000.00,1,42000.00);
/*!40000 ALTER TABLE `detalle_pedido` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mascotas`
--

DROP TABLE IF EXISTS `mascotas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `mascotas` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `usuario_id` bigint unsigned NOT NULL,
  `nombre` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tipo` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `edad` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `etapa` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `alimentacion` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `preferencias` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`) /*T![clustered_index] NONCLUSTERED */,
  KEY `fk_mascotas_usuario` (`usuario_id`),
  CONSTRAINT `fk_mascotas_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mascotas`
--

LOCK TABLES `mascotas` WRITE;
/*!40000 ALTER TABLE `mascotas` DISABLE KEYS */;
/*!40000 ALTER TABLE `mascotas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pedidos`
--

DROP TABLE IF EXISTS `pedidos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `pedidos` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `usuario_id` bigint unsigned NOT NULL,
  `nombre_cliente` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `correo_cliente` varchar(190) COLLATE utf8mb4_unicode_ci NOT NULL,
  `telefono` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tipo_entrega` enum('domicilio','recogida') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'domicilio',
  `direccion` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `barrio` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `distancia_km` decimal(7,2) DEFAULT NULL,
  `metodo_pago` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `notas` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `subtotal` decimal(12,2) NOT NULL,
  `envio` decimal(12,2) NOT NULL DEFAULT '0.00',
  `total` decimal(12,2) NOT NULL,
  `estado` enum('pendiente','confirmado','preparando','enviado','entregado','cancelado') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pendiente',
  `fecha_creacion` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) /*T![clustered_index] NONCLUSTERED */,
  KEY `idx_pedidos_usuario_fecha` (`usuario_id`,`fecha_creacion`),
  CONSTRAINT `fk_pedidos_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci AUTO_INCREMENT=90002;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pedidos`
--

LOCK TABLES `pedidos` WRITE;
/*!40000 ALTER TABLE `pedidos` DISABLE KEYS */;
INSERT INTO `pedidos` VALUES
(1,1,'Prueba Mascotitas','prueba@mascotitas.com','3001234567','domicilio','Calle de prueba 123','Centro',5.00,'contraentrega','',80000.00,10000.00,90000.00,'entregado','2026-11-04 01:37:31'),
(2,2,'Kozy','prueba1@mascotitas.com','3125518363','domicilio','Calle de prueba 1234','Centro sur',5.00,'contraentrega','',80000.00,10000.00,90000.00,'entregado','2026-11-11 23:27:17'),
(3,2,'Kozy','prueba1@mascotitas.com','3125518363','domicilio','Calle de prueba 1234','Centro sur',5.00,'contraentrega','',20000.00,10000.00,30000.00,'entregado','2026-11-11 23:33:13'),
(30002,2,'Kozy','prueba1@mascotitas.com','3125518363','recogida','Calle de prueba 1234','Centro sur',0.10,'contraentrega','<zx<zx',102000.00,0.00,102000.00,'entregado','2026-11-30 22:09:53'),
(60002,2,'Kozy','prueba1@mascotitas.com','3125518363','domicilio','Calle de prueba 1234','Centro sur',5.00,'contraentrega','prueba de venta',42000.00,10000.00,52000.00,'preparando','2026-12-03 22:18:04');
/*!40000 ALTER TABLE `pedidos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `productos`
--

DROP TABLE IF EXISTS `productos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `productos` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `categoria_id` int unsigned NOT NULL,
  `nombre` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `detalles` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `precio` decimal(12,2) NOT NULL DEFAULT '0.00',
  `stock` int unsigned NOT NULL DEFAULT '0',
  `mascota` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'otras',
  `imagen` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `emoji` varchar(12) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `etiqueta` varchar(60) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `estado` tinyint(1) NOT NULL DEFAULT '1',
  `fecha_creacion` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) /*T![clustered_index] NONCLUSTERED */,
  KEY `fk_productos_categoria` (`categoria_id`),
  KEY `idx_productos_estado_categoria` (`estado`,`categoria_id`),
  CONSTRAINT `fk_productos_categoria` FOREIGN KEY (`categoria_id`) REFERENCES `categorias` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci AUTO_INCREMENT=150002;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `productos`
--

LOCK TABLES `productos` WRITE;
/*!40000 ALTER TABLE `productos` DISABLE KEYS */;
INSERT INTO `productos` VALUES
(1,7,'Alimento para perro adulto','Alimento para la alimentación diaria.','Completa marca, peso e ingredientes antes de publicar.',60000.00,7,'perros',NULL,'🥣','Popular',1,'2026-10-28 20:21:04'),
(2,10,'Juguete mordedor','Un juguete para sus momentos de juego.','Selecciona el tamaño apropiado para tu mascota.',20000.00,12,'perros',NULL,'🦴','Diversión',1,'2026-10-28 20:21:04'),
(60002,11,'Arnés ajustable acolchado','Arnés regulable para paseos diarios.','Arnés regulable para paseos diarios.',42000.00,8,'perros','https://res.cloudinary.com/gmw0eqy7/image/upload/v1795741171/mascotitas/productos/u83fhdzikrglfok9f8tv.jpg','','Nuevo',1,'2026-11-26 22:31:30'),
(120002,11,'Collar de Prueba','alimeto para perro','lleno de proteinas para tu mascota',16000.00,15000,'perros','https://res.cloudinary.com/gmw0eqy7/image/upload/v1796336525/mascotitas/productos/mbykojv7nf4l7tfczyzr.jpg','🐶','Nuevo',1,'2026-12-03 22:22:06');
/*!40000 ALTER TABLE `productos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sesiones_php`
--

DROP TABLE IF EXISTS `sesiones_php`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `sesiones_php` (
  `id` varchar(128) NOT NULL,
  `datos` mediumblob NOT NULL,
  `expiracion` int unsigned NOT NULL,
  PRIMARY KEY (`id`) /*T![clustered_index] CLUSTERED */,
  KEY `idx_sesiones_expiracion` (`expiracion`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sesiones_php`
--

LOCK TABLES `sesiones_php` WRITE;
/*!40000 ALTER TABLE `sesiones_php` DISABLE KEYS */;
INSERT INTO `sesiones_php` VALUES
('0ffea99beac210860ec15965d2f904ce','',1796345796),
('257dbb44a0bfd8ae60e79de21d8deca1','',1796344355),
('26f46b1210c5d223aa7bba5826d7d26e','',1796352067),
('38b99a955001e160c39567e0ec6ead5e','',1796347212),
('4367ed298f372148de0d88707adcaad2','',1796338608),
('4e679d6666680f873f5e5838b66e7c6b','',1796341990),
('677d6f2fd5794c39b196fc23a0f45751','',1796337657),
('89d41460fdc7d5f79732dfa6cc498290','',1796339926),
('930661f46cd51819846c97705da6073c','',1796343602),
('9ffdbef375d2a3fe19c7242500daaefe','',1796345796),
('a2558bf2debc4658d22c36f8a5c3e49d','usuario|a:8:{s:2:\"id\";i:2;s:4:\"name\";s:4:\"Kozy\";s:5:\"email\";s:22:\"prueba1@mascotitas.com\";s:5:\"phone\";s:10:\"3125518363\";s:7:\"address\";s:20:\"Calle de prueba 1234\";s:12:\"neighborhood\";s:10:\"Centro sur\";s:4:\"role\";s:7:\"cliente\";s:5:\"photo\";s:47:\"uploads/usuarios/usuario_2_ececcb7076c43892.png\";}',1796337652),
('ad565284727e66e4b63785cd25d72c7d','',1796338609),
('b3db8d68e6d1d5fb24c82f73dbba2005','',1796347212),
('ba56ce70f1c90e324eff90b945c66518','',1796343603),
('bd1ae66a29c8672f1d8fa6e137c726d6','',1796341990),
('c854220fdd8199de66c36795ea20f76c','',1796339911),
('e5211cb72dce169280ddf3561b23256b','',1796339912);
/*!40000 ALTER TABLE `sesiones_php` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `usuarios`
--

DROP TABLE IF EXISTS `usuarios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `usuarios` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `nombre` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `correo` varchar(190) COLLATE utf8mb4_unicode_ci NOT NULL,
  `contrasena_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `telefono` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `direccion` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `barrio` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `rol` enum('cliente','admin') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'cliente',
  `estado` tinyint(1) NOT NULL DEFAULT '1',
  `fecha_creacion` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `foto` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`) /*T![clustered_index] NONCLUSTERED */,
  UNIQUE KEY `correo` (`correo`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci AUTO_INCREMENT=90002;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `usuarios`
--

LOCK TABLES `usuarios` WRITE;
/*!40000 ALTER TABLE `usuarios` DISABLE KEYS */;
INSERT INTO `usuarios` VALUES
(1,'Prueba Mascotitas','prueba@mascotitas.com','$2y$12$0PdyfDZm090/sbZUN8Riz.mgua1AAZZA2apVsGqSYzUiHS0ge5ir6','3001234567','Calle de prueba 123','Centro','admin',1,'2026-10-29 23:43:35',NULL),
(2,'Kozy','prueba1@mascotitas.com','$2y$12$rS6to8q2DLlwIZYiWBBAHu7g04j89YYe7GgcMuI59.HM340B88p1q','3125518363','Calle de prueba 1234','Centro sur','cliente',1,'2026-11-07 00:20:29','uploads/usuarios/usuario_2_ececcb7076c43892.png'),
(30002,'Prueba Mascotitas','prueba2@mascotitas.com','$2y$10$mXgQL6ZvIwN1Ro8Sw1MnMuRNAtwAcvZ4SUGvMVEudP9MYF5.8qJfm','','','','cliente',1,'2026-11-24 02:26:57',NULL),
(60002,'harold pacheco','harolpacheco2890@gmail.com','$2y$10$NjEEYIAVUdsYYfcnFwAih.rw7DlBjTA14BwJJKPbplpQkGumeA3Ma','3132179296','calle 51 sur #81 c-12','britalia','cliente',1,'2026-11-24 02:51:31',NULL);
/*!40000 ALTER TABLE `usuarios` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-04 16:33:32
