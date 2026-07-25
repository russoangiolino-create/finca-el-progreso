// server.js
// Servidor de la Finca El Progreso (Fase 2).
// - Sirve el sitio estatico existente (index, nosotros, gestion, reportes, etc.)
// - Expone la API REST del proceso "Registro de Produccion de Leche" (CRUD completo)

require("dotenv").config();
const path = require("path");
const express = require("express");
const { query } = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

// ---------- Middlewares ----------
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Sirve todas las paginas .html, css/, js/ e img/ desde la raiz del proyecto.
// dotfiles: "ignore" evita que el .env sea accesible por HTTP.
app.use(express.static(__dirname, { dotfiles: "ignore" }));

// ============================================================
//  API: GANADO (tabla 1) -> alimenta el <select> del formulario
// ============================================================
app.get("/api/ganado", async (req, res) => {
  try {
    const { rows } = await query(
      "SELECT id, codigo, nombre, raza, estado FROM ganado ORDER BY codigo ASC"
    );
    res.json(rows);
  } catch (err) {
    console.error("GET /api/ganado ->", err.message);
    res.status(500).json({ error: "No se pudo obtener el hato ganadero." });
  }
});

// ============================================================
//  Validacion del lado del servidor (reutilizable)
// ============================================================
function validarProduccion(body) {
  const errores = [];
  const ganadoId = parseInt(body.ganado_id, 10);
  const fecha = (body.fecha || "").trim();
  const cantidad = parseFloat(body.cantidad_litros);
  const turno = (body.turno || "").trim();
  const observaciones = (body.observaciones || "").trim();

  if (!Number.isInteger(ganadoId) || ganadoId <= 0) {
    errores.push("Debe seleccionar una vaca valida.");
  }
  if (!fecha) {
    errores.push("La fecha es obligatoria.");
  } else if (Number.isNaN(Date.parse(fecha))) {
    errores.push("La fecha no tiene un formato valido.");
  }
  if (Number.isNaN(cantidad)) {
    errores.push("La cantidad de litros es obligatoria y debe ser numerica.");
  } else if (cantidad <= 0 || cantidad > 100) {
    errores.push("La cantidad de litros debe estar entre 0.1 y 100.");
  }
  const turnosValidos = ["Manana", "Tarde", "Noche"];
  if (!turno) {
    errores.push("El turno es obligatorio.");
  } else if (!turnosValidos.includes(turno)) {
    errores.push("El turno debe ser Manana, Tarde o Noche.");
  }
  if (observaciones.length > 250) {
    errores.push("Las observaciones no pueden superar 250 caracteres.");
  }

  return {
    errores,
    valores: { ganadoId, fecha, cantidad, turno, observaciones },
  };
}

// ============================================================
//  API: PRODUCCION DE LECHE (tabla 2) -> CRUD completo
// ============================================================

// LISTAR (con datos de la vaca via JOIN)
app.get("/api/produccion", async (req, res) => {
  try {
    const { rows } = await query(
      `SELECT p.id,
              g.codigo        AS codigo_vaca,
              g.nombre        AS nombre_vaca,
              g.raza          AS raza,
              p.fecha,
              p.cantidad_litros,
              p.turno,
              p.observaciones,
              g.estado
         FROM produccion_leche p
         JOIN ganado g ON g.id = p.ganado_id
        ORDER BY p.fecha DESC, p.id DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error("GET /api/produccion ->", err.message);
    res.status(500).json({ error: "No se pudieron obtener los registros." });
  }
});

// OBTENER uno (para precargar el formulario al editar)
app.get("/api/produccion/:id", async (req, res) => {
  try {
    const { rows } = await query(
      `SELECT id, ganado_id, fecha, cantidad_litros, turno, observaciones
         FROM produccion_leche WHERE id = $1`,
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: "Registro no encontrado." });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error("GET /api/produccion/:id ->", err.message);
    res.status(500).json({ error: "No se pudo obtener el registro." });
  }
});

// CREAR
app.post("/api/produccion", async (req, res) => {
  const { errores, valores } = validarProduccion(req.body);
  if (errores.length > 0) {
    return res.status(400).json({ error: errores.join(" ") });
  }
  try {
    const { rows } = await query(
      `INSERT INTO produccion_leche (ganado_id, fecha, cantidad_litros, turno, observaciones)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
      [valores.ganadoId, valores.fecha, valores.cantidad, valores.turno, valores.observaciones || null]
    );
    res.status(201).json({ mensaje: "Registro guardado correctamente.", id: rows[0].id });
  } catch (err) {
    console.error("POST /api/produccion ->", err.message);
    res.status(500).json({ error: "No se pudo guardar el registro." });
  }
});

// ACTUALIZAR
app.put("/api/produccion/:id", async (req, res) => {
  const { errores, valores } = validarProduccion(req.body);
  if (errores.length > 0) {
    return res.status(400).json({ error: errores.join(" ") });
  }
  try {
    const { rowCount } = await query(
      `UPDATE produccion_leche
          SET ganado_id = $1, fecha = $2, cantidad_litros = $3, turno = $4, observaciones = $5
        WHERE id = $6`,
      [valores.ganadoId, valores.fecha, valores.cantidad, valores.turno, valores.observaciones || null, req.params.id]
    );
    if (rowCount === 0) {
      return res.status(404).json({ error: "Registro no encontrado." });
    }
    res.json({ mensaje: "Registro actualizado correctamente." });
  } catch (err) {
    console.error("PUT /api/produccion/:id ->", err.message);
    res.status(500).json({ error: "No se pudo actualizar el registro." });
  }
});

// ELIMINAR
app.delete("/api/produccion/:id", async (req, res) => {
  try {
    const { rowCount } = await query(
      "DELETE FROM produccion_leche WHERE id = $1",
      [req.params.id]
    );
    if (rowCount === 0) {
      return res.status(404).json({ error: "Registro no encontrado." });
    }
    res.json({ mensaje: "Registro eliminado correctamente." });
  } catch (err) {
    console.error("DELETE /api/produccion/:id ->", err.message);
    res.status(500).json({ error: "No se pudo eliminar el registro." });
  }
});

// ---------- Arranque ----------
app.listen(PORT, () => {
  console.log(`Servidor Finca El Progreso corriendo en http://localhost:${PORT}`);
});
