// db.js
// Pool de conexiones a PostgreSQL. Las credenciales se leen del archivo .env
// para no dejar datos sensibles escritos en el codigo.

require("dotenv").config();
const { Pool } = require("pg");

const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 5432,
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || "postgres",
  database: process.env.DB_NAME || "finca_el_progreso",
});

pool.on("error", (err) => {
  console.error("Error inesperado en el pool de PostgreSQL:", err.message);
});

// Helper para lanzar consultas parametrizadas
function query(text, params) {
  return pool.query(text, params);
}

module.exports = { pool, query };
