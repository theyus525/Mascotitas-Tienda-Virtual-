CREATE DATABASE IF NOT EXISTS mascotitas_petshop
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE mascotitas_petshop;

CREATE TABLE IF NOT EXISTS categorias (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL UNIQUE,
  slug VARCHAR(80) NOT NULL UNIQUE,
  estado TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS productos (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  categoria_id INT UNSIGNED NOT NULL,
  nombre VARCHAR(160) NOT NULL,
  descripcion TEXT NULL,
  detalles TEXT NULL,
  precio DECIMAL(12,2) NOT NULL DEFAULT 0,
  stock INT UNSIGNED NOT NULL DEFAULT 0,
  mascota VARCHAR(40) NOT NULL DEFAULT 'otras',
  imagen VARCHAR(255) NULL,
  emoji VARCHAR(12) NULL,
  etiqueta VARCHAR(60) NULL,
  estado TINYINT(1) NOT NULL DEFAULT 1,
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_productos_categoria FOREIGN KEY (categoria_id) REFERENCES categorias(id),
  INDEX idx_productos_estado_categoria (estado, categoria_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS usuarios (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  correo VARCHAR(190) NOT NULL UNIQUE,
  contrasena_hash VARCHAR(255) NOT NULL,
  telefono VARCHAR(30) NULL,
  direccion VARCHAR(255) NULL,
  barrio VARCHAR(120) NULL,
  rol ENUM('cliente','admin') NOT NULL DEFAULT 'cliente',
  estado TINYINT(1) NOT NULL DEFAULT 1,
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS pedidos (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id BIGINT UNSIGNED NOT NULL,
  nombre_cliente VARCHAR(120) NOT NULL,
  correo_cliente VARCHAR(190) NOT NULL,
  telefono VARCHAR(30) NOT NULL,
  tipo_entrega ENUM('domicilio','recogida') NOT NULL DEFAULT 'domicilio',
  direccion VARCHAR(255) NULL,
  barrio VARCHAR(120) NULL,
  distancia_km DECIMAL(7,2) NULL,
  metodo_pago VARCHAR(40) NOT NULL,
  notas TEXT NULL,
  subtotal DECIMAL(12,2) NOT NULL,
  envio DECIMAL(12,2) NOT NULL DEFAULT 0,
  total DECIMAL(12,2) NOT NULL,
  estado ENUM('pendiente','confirmado','preparando','enviado','entregado','cancelado') NOT NULL DEFAULT 'pendiente',
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_pedidos_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  INDEX idx_pedidos_usuario_fecha (usuario_id, fecha_creacion)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS detalle_pedido (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  pedido_id BIGINT UNSIGNED NOT NULL,
  producto_id INT UNSIGNED NOT NULL,
  nombre_producto VARCHAR(160) NOT NULL,
  precio_unitario DECIMAL(12,2) NOT NULL,
  cantidad INT UNSIGNED NOT NULL,
  subtotal DECIMAL(12,2) NOT NULL,
  CONSTRAINT fk_detalle_pedido FOREIGN KEY (pedido_id) REFERENCES pedidos(id),
  CONSTRAINT fk_detalle_producto FOREIGN KEY (producto_id) REFERENCES productos(id),
  INDEX idx_detalle_pedido (pedido_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS mascotas (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id BIGINT UNSIGNED NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  tipo VARCHAR(40) NOT NULL,
  edad VARCHAR(40) NULL,
  etapa VARCHAR(40) NULL,
  alimentacion TEXT NULL,
  preferencias TEXT NULL,
  CONSTRAINT fk_mascotas_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
) ENGINE=InnoDB;

INSERT IGNORE INTO categorias (nombre, slug) VALUES
('Perros','perros'), ('Gatos','gatos'), ('Aves','aves'),
('Roedores','roedores'), ('Peces','peces'), ('Otras mascotas','otras-mascotas'),
('Alimentación','comida'), ('Comida especial','especial'), ('Premios','premios'),
('Juguetería','jugueteria'), ('Adiestramiento','adiestramiento'),
('Bienestar','bienestar'), ('Eventos','eventos');

-- Productos de ejemplo: cambia nombres, precios, imágenes y stock por los reales.
INSERT INTO productos (categoria_id,nombre,descripcion,detalles,precio,stock,mascota,imagen,emoji,etiqueta)
SELECT id,'Alimento para perro adulto','Alimento para la alimentación diaria.',
       'Completa marca, peso e ingredientes antes de publicar.',65000,10,'perros',NULL,'🥣','Popular'
FROM categorias WHERE slug='comida'
AND NOT EXISTS (SELECT 1 FROM productos WHERE nombre='Alimento para perro adulto');

INSERT INTO productos (categoria_id,nombre,descripcion,detalles,precio,stock,mascota,imagen,emoji,etiqueta)
SELECT id,'Juguete mordedor','Un juguete para sus momentos de juego.',
       'Selecciona el tamaño apropiado para tu mascota.',18000,15,'perros',NULL,'🦴','Diversión'
FROM categorias WHERE slug='jugueteria'
AND NOT EXISTS (SELECT 1 FROM productos WHERE nombre='Juguete mordedor');
