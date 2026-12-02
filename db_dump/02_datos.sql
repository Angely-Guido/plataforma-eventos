SET NAMES utf8mb4;
SET time_zone = '-06:00'; 
USE plataforma_eventos;

START TRANSACTION;


-- Roles
INSERT INTO rol (id_rol, nombre) VALUES
    (1, 'Administrador'),
    (2, 'Organizador'),
    (3, 'Ayudante'),
    (4, 'Cliente');

-- Categorías y lugares
INSERT INTO categoria (id_categoria, nombre, descripcion) VALUES
    (1, 'Concierto',   'Presentaciones musicales en vivo'),
    (2, 'Feria',       'Exposición y venta de productos y servicios'),
    (3, 'Taller',      'Actividad práctica con cupo reducido'),
    (4, 'Conferencia', 'Charlas y foros');

INSERT INTO lugar (id_lugar, nombre, direccion, capacidad) VALUES
    (1, 'Centro de Convenciones Caribe', 'Limón centro, 100 m norte del parque', 300),
    (2, 'Anfiteatro Municipal',          'Limón centro, frente al malecón',      500),
    (3, 'Aula Magna Demo',               'Limón, campus universitario',           40),
    (4, 'Parque de Ferias Demo',         'Siquirres, 200 m este de la plaza',   1000);

-- Usuarios
--  1 Administrador | 2-3 Organizadores | 4-5 Ayudantes
--  6-9 Clientes    | 10 Cliente desactivado (para probar el rechazo)
-- Contraseña de todos los usuarios semilla: 1234
SET @hash = '$2y$10$kQZ1HyC3j1OHxzE/ZEDnse2wLr7pt4AjxZb.m36knF7NTFqb/m.NG';
SET @registro = NOW() - INTERVAL 60 DAY;

INSERT INTO usuario
    (id_usuario, nombre, apellidos, correo, hash_contrasena, id_rol, activo, fecha_registro)
VALUES
    (1,  'Admin',  'Principal',      'admin@example.com',        @hash, 1, TRUE,  @registro),
    (2,  'Olga',   'Mora Vega',      'organizador1@example.com', @hash, 2, TRUE,  @registro),
    (3,  'Oscar',  'Rojas Solano',   'organizador2@example.com', @hash, 2, TRUE,  @registro),
    (4,  'Ana',    'Brown Castro',   'ayudante1@example.com',    @hash, 3, TRUE,  @registro),
    (5,  'Andrés', 'Campos Díaz',    'ayudante2@example.com',    @hash, 3, TRUE,  @registro),
    (6,  'Carla',  'Jiménez Arias',  'cliente1@example.com',     @hash, 4, TRUE,  @registro),
    (7,  'Carlos', 'Sánchez Mena',   'cliente2@example.com',     @hash, 4, TRUE,  @registro),
    (8,  'Celia',  'Quirós León',    'cliente3@example.com',     @hash, 4, TRUE,  @registro),
    (9,  'César',  'Vargas Núñez',   'cliente4@example.com',     @hash, 4, TRUE,  @registro),
    (10, 'Cintia', 'Salas Ureña',    'inactivo@example.com',     @hash, 4, FALSE, @registro);

-- Eventos: un caso para cada situación que hay que probar
--  1 y 2: finalizados (reportes)
--  3: en curso (escanear entradas)
--  4: futuro (comprar y cancelar)
--  5: dentro de 2 días (ya pasó el plazo de cancelación)
--  6: borrador (el cliente no debe verlo)
--  7: cancelado
-- 
SET @creado = NOW() - INTERVAL 55 DAY;

INSERT INTO evento
    (id_evento, titulo, descripcion, fecha_inicio, fecha_fin, estado,
    id_categoria, id_lugar, id_organizador, fecha_creacion)
VALUES
    (1, 'Festival de Calipso', 'Música caribeña en vivo',
        TIMESTAMP(CURDATE() - INTERVAL 30 DAY, '18:00'),
        TIMESTAMP(CURDATE() - INTERVAL 30 DAY, '23:00'),
        'publicado', 1, 2, 2, @creado),
    (2, 'Taller de Fotografía', 'Fotografía básica con el teléfono',
        TIMESTAMP(CURDATE() - INTERVAL 12 DAY, '09:00'),
        TIMESTAMP(CURDATE() - INTERVAL 12 DAY, '12:00'),
        'publicado', 3, 3, 3, @creado),
    (3, 'Feria de Emprendedores', 'Productos locales de la provincia',
        NOW() - INTERVAL 1 HOUR,
        NOW() + INTERVAL 7 DAY,
        'publicado', 2, 4, 2, @creado),
    (4, 'Concierto de Fin de Año', 'Bandas invitadas',
        TIMESTAMP(CURDATE() + INTERVAL 20 DAY, '19:00'),
        TIMESTAMP(CURDATE() + INTERVAL 20 DAY, '23:00'),
        'publicado', 1, 2, 2, @creado),
    (5, 'Foro de Tecnología', 'Charlas sobre desarrollo de software',
        TIMESTAMP(CURDATE() + INTERVAL 2 DAY, '09:00'),
        TIMESTAMP(CURDATE() + INTERVAL 2 DAY, '16:00'),
        'publicado', 4, 1, 3, @creado),
    (6, 'Feria del Libro', 'Todavía en preparación',
        TIMESTAMP(CURDATE() + INTERVAL 40 DAY, '10:00'),
        TIMESTAMP(CURDATE() + INTERVAL 41 DAY, '18:00'),
        'borrador', 2, 1, 2, @creado),
    (7, 'Taller de Cocina Caribeña', 'Suspendido por el organizador',
        TIMESTAMP(CURDATE() + INTERVAL 15 DAY, '14:00'),
        TIMESTAMP(CURDATE() + INTERVAL 15 DAY, '17:00'),
        'cancelado', 3, 3, 3, @creado);

-- Ayudantes asignados (solo usuarios con rol Ayudante)
INSERT INTO evento_ayudante (id_evento, id_ayudante) VALUES
    (1, 4), (1, 5),
    (2, 4),
    (3, 4), (3, 5),
    (4, 5),
    (5, 4);

-- Tipos de entrada
-- La suma de cupos de cada evento cabe en su lugar.
-- Hay entradas gratuitas (precio 0) y un tipo casi agotado (id 10:
-- cupo 3 con 2 vendidas) para demostrar que no hay sobreventa.

INSERT INTO tipo_entrada (id_tipo_entrada, id_evento, nombre, precio, cupo) VALUES
    (1,  1, 'General',       5000.00, 400),
    (2,  1, 'VIP',          12000.00, 100),
    (3,  2, 'General',       8000.00,  30),
    (4,  2, 'Estudiante',    4000.00,  10),
    (5,  3, 'Entrada libre',    0.00, 800),
    (6,  3, 'Preferencial',  3000.00, 100),
    (7,  4, 'General',      10000.00, 400),
    (8,  4, 'VIP',          20000.00,  80),
    (9,  5, 'General',       6000.00, 250),
    (10, 5, 'Cupo especial', 2000.00,   3),
    (11, 6, 'General',       2000.00, 200),
    (12, 7, 'General',       7000.00,  30);

-- Entradas
-- Columnas de la lista: tipo, cliente, días desde la compra, estado,
-- validador (NULL = sin escanear).
-- El precio pagado se toma del tipo y el código es aleatorio.
-- El check-in queda 15 minutos después del inicio del evento, y la fecha
-- y el validador se llenan juntos.
INSERT INTO entrada
    (codigo, id_tipo_entrada, id_cliente, precio_pagado, estado,
    fecha_emision, fecha_checkin, id_validador)
SELECT
    LOWER(HEX(RANDOM_BYTES(16))),
    t.id_tipo_entrada,
    d.cliente,
    t.precio,
    d.estado,
    NOW() - INTERVAL d.dias DAY,
    IF(d.validador IS NULL, NULL, e.fecha_inicio + INTERVAL 15 MINUTE),
    d.validador
FROM (VALUES
    -- Evento 1: finalizado
    ROW(1,  6, 50, 'confirmada', 4),
    ROW(1,  6, 50, 'confirmada', 4),
    ROW(1,  7, 46, 'confirmada', 5),
    ROW(1,  8, 44, 'confirmada', 5),
    ROW(1,  8, 44, 'confirmada', NULL),
    ROW(1,  9, 39, 'cancelada',  NULL),
    ROW(2,  7, 38, 'confirmada', 4),
    ROW(2,  9, 35, 'confirmada', 2),
    ROW(2,  6, 33, 'confirmada', NULL),
    -- Evento 2: finalizado
    ROW(3,  6, 28, 'confirmada', 4),
    ROW(3,  7, 25, 'confirmada', 4),
    ROW(3,  8, 22, 'cancelada',  NULL),
    ROW(4,  9, 18, 'confirmada', 4),
    ROW(4,  8, 15, 'confirmada', NULL),
    -- Evento 3: en curso (hay entradas listas para escanear)
    ROW(5,  6, 10, 'confirmada', 4),
    ROW(5,  6, 10, 'confirmada', NULL),
    ROW(5,  7,  8, 'confirmada', NULL),
    ROW(6,  8,  6, 'confirmada', 5),
    ROW(6,  9,  3, 'confirmada', NULL),
    ROW(6,  9,  3, 'cancelada',  NULL),
    -- Evento 4: futuro
    ROW(7,  6, 20, 'confirmada', NULL),
    ROW(7,  6, 20, 'confirmada', NULL),
    ROW(7,  7, 13, 'confirmada', NULL),
    ROW(7,  8,  7, 'cancelada',  NULL),
    ROW(8,  9,  4, 'confirmada', NULL),
    ROW(8,  7,  1, 'confirmada', NULL),
    -- Evento 5: dentro de 2 días
    ROW(9,  6, 11, 'confirmada', NULL),
    ROW(9,  8,  5, 'confirmada', NULL),
    ROW(10, 7,  9, 'confirmada', NULL),
    ROW(10, 9,  2, 'confirmada', NULL),
    -- Evento 7: cancelado (todas sus entradas quedan canceladas)
    ROW(12, 6,  9, 'cancelada',  NULL),
    ROW(12, 8,  6, 'cancelada',  NULL)
) AS d (tipo, cliente, dias, estado, validador)
JOIN tipo_entrada t ON t.id_tipo_entrada = d.tipo
JOIN evento e       ON e.id_evento = t.id_evento;

COMMIT;
