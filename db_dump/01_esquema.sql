SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS plataforma_eventos
    CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE plataforma_eventos;

CREATE TABLE rol (
    id_rol INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    CONSTRAINT uq_rol_nombre UNIQUE (nombre)
) ENGINE = InnoDB;

CREATE TABLE categoria (
    id_categoria INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    descripcion VARCHAR(255) NULL,
    CONSTRAINT uq_categoria_nombre UNIQUE (nombre)
) ENGINE = InnoDB;

CREATE TABLE lugar (
    id_lugar INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    direccion VARCHAR(255) NOT NULL,
    capacidad INT NOT NULL,
    CONSTRAINT ck_lugar_capacidad CHECK (capacidad > 0)
) ENGINE = InnoDB;

CREATE TABLE usuario (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(75) NOT NULL,
    apellidos VARCHAR(75) NOT NULL,
    correo VARCHAR(254) NOT NULL,
    hash_contrasena VARCHAR(255) NOT NULL,
    id_rol INT NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_registro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    refresh_token VARCHAR(255) NULL,
    CONSTRAINT uq_usuario_correo UNIQUE (correo),                
    CONSTRAINT fk_usuario_rol FOREIGN KEY (id_rol)
        REFERENCES rol (id_rol) ON DELETE RESTRICT
) ENGINE = InnoDB;

CREATE TABLE evento (
    id_evento INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(150) NOT NULL,
    descripcion TEXT NULL,
    fecha_inicio DATETIME NOT NULL,
    fecha_fin DATETIME NOT NULL,
    estado ENUM('borrador', 'publicado', 'cancelado') NOT NULL DEFAULT 'borrador',
    id_categoria INT NOT NULL,
    id_lugar INT NOT NULL,
    id_organizador INT NOT NULL,
    fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    imagen_banner VARCHAR(255) NULL,
    CONSTRAINT ck_evento_fechas CHECK (fecha_fin > fecha_inicio),  
    CONSTRAINT fk_evento_categoria FOREIGN KEY (id_categoria)
        REFERENCES categoria (id_categoria) ON DELETE RESTRICT,
    CONSTRAINT fk_evento_lugar FOREIGN KEY (id_lugar)
        REFERENCES lugar (id_lugar) ON DELETE RESTRICT,
    CONSTRAINT fk_evento_organizador FOREIGN KEY (id_organizador)
        REFERENCES usuario (id_usuario) ON DELETE RESTRICT
) ENGINE = InnoDB;

CREATE TABLE evento_ayudante (
    id_evento INT NOT NULL,
    id_ayudante INT NOT NULL,
    PRIMARY KEY (id_evento, id_ayudante),
    CONSTRAINT fk_ea_evento FOREIGN KEY (id_evento)
        REFERENCES evento (id_evento) ON DELETE RESTRICT,
    CONSTRAINT fk_ea_ayudante FOREIGN KEY (id_ayudante)
        REFERENCES usuario (id_usuario) ON DELETE RESTRICT
) ENGINE = InnoDB;

CREATE TABLE tipo_entrada (
    id_tipo_entrada INT AUTO_INCREMENT PRIMARY KEY,
    id_evento INT NOT NULL,
    nombre VARCHAR(50) NOT NULL,
    precio DECIMAL(10, 2) NOT NULL,
    cupo INT NOT NULL,
    CONSTRAINT uq_tipo_evento_nombre UNIQUE (id_evento, nombre),   
    CONSTRAINT ck_tipo_precio CHECK (precio >= 0),                
    CONSTRAINT ck_tipo_cupo CHECK (cupo >= 0),                    
    CONSTRAINT fk_tipo_evento FOREIGN KEY (id_evento)
        REFERENCES evento (id_evento) ON DELETE RESTRICT
) ENGINE = InnoDB;

CREATE TABLE entrada (
    id_entrada INT AUTO_INCREMENT PRIMARY KEY,
    codigo CHAR(32) NOT NULL,
    id_tipo_entrada INT NOT NULL,
    id_cliente INT NOT NULL,
    precio_pagado DECIMAL(10, 2) NOT NULL,
    estado ENUM('confirmada', 'cancelada') NOT NULL DEFAULT 'confirmada',
    fecha_emision DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_checkin DATETIME NULL,
    id_validador INT NULL,
    CONSTRAINT uq_entrada_codigo UNIQUE (codigo),
    CONSTRAINT ck_entrada_precio CHECK (precio_pagado >= 0),      
    CONSTRAINT ck_entrada_checkin                                 
        CHECK ((fecha_checkin IS NULL) = (id_validador IS NULL)),
    CONSTRAINT fk_entrada_tipo FOREIGN KEY (id_tipo_entrada)
        REFERENCES tipo_entrada (id_tipo_entrada) ON DELETE RESTRICT,
    CONSTRAINT fk_entrada_cliente FOREIGN KEY (id_cliente)
        REFERENCES usuario (id_usuario) ON DELETE RESTRICT,
    CONSTRAINT fk_entrada_validador FOREIGN KEY (id_validador)
        REFERENCES usuario (id_usuario) ON DELETE RESTRICT
) ENGINE = InnoDB;
