
DROP TABLE IF EXISTS produccion_leche;
DROP TABLE IF EXISTS ganado;


-- Tabla 1: ganado  (el hato de la finca) LLAVE PRIMARIA: id
CREATE TABLE ganado (
    id               SERIAL PRIMARY KEY,
    codigo           VARCHAR(20)  NOT NULL UNIQUE,
    nombre           VARCHAR(100) NOT NULL,
    raza             VARCHAR(50),
    fecha_nacimiento DATE,
    estado           VARCHAR(20)  NOT NULL DEFAULT 'Activo'
);


-- Tabla 2: produccion_leche  (registros del proceso)
--   ganado_id -> LLAVE FORANEA que apunta a ganado(id)
CREATE TABLE produccion_leche (
    id               SERIAL PRIMARY KEY,
    ganado_id        INTEGER       NOT NULL,
    fecha            DATE          NOT NULL,
    cantidad_litros  NUMERIC(6,2)  NOT NULL CHECK (cantidad_litros > 0),
    turno            VARCHAR(20)   NOT NULL,
    observaciones    TEXT,
    created_at       TIMESTAMP     NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_ganado
        FOREIGN KEY (ganado_id)
        REFERENCES ganado (id)
        ON DELETE CASCADE
);

-- Datos de prueba: hato
INSERT INTO ganado (codigo, nombre, raza, fecha_nacimiento, estado) VALUES
    ('V-001', 'Lucero',   'Holstein',    '2020-03-14', 'Activo'),
    ('V-002', 'Estrella', 'Pardo Suizo', '2019-08-02', 'Activo'),
    ('V-003', 'Manchita', 'Jersey',      '2021-01-25', 'Activo'),
    ('V-004', 'Canela',   'Girolando',   '2018-11-10', 'Activo'),
    ('V-005', 'Perla',    'Holstein',    '2022-05-30', 'Activo');


-- Datos de prueba: produccion de leche
INSERT INTO produccion_leche (ganado_id, fecha, cantidad_litros, turno, observaciones) VALUES
    (1, '2026-07-20', 18.50, 'Manana', 'Produccion estable'),
    (1, '2026-07-20', 15.20, 'Tarde',  NULL),
    (2, '2026-07-20', 21.00, 'Manana', 'Buen rendimiento'),
    (3, '2026-07-21', 12.80, 'Manana', 'Recien parida'),
    (4, '2026-07-21', 17.40, 'Tarde',  'Sin novedad'),
    (5, '2026-07-22', 19.90, 'Manana', 'Primera lactancia'),
    (2, '2026-07-22', 20.10, 'Tarde',  NULL);
