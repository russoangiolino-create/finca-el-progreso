/* =========================================================
   FINCA EL PROGRESO - REPORTES
   Genera el informe consultando /api/produccion (PostgreSQL)
   ========================================================= */

const API_REPORTE = "/api/produccion";

const cuerpoReporte = document.getElementById("cuerpoReporte");
const alertaError = document.getElementById("alertaError");

document.addEventListener("DOMContentLoaded", () => {
  cargarReporte();
  document.getElementById("btnImprimir").addEventListener("click", () => window.print());
});

async function cargarReporte() {
  try {
    const res = await fetch(API_REPORTE);
    if (!res.ok) throw new Error("No se pudo obtener el informe desde la base de datos.");
    const registros = await res.json();
    pintarResumen(registros);
    pintarReporte(registros);
  } catch (err) {
    alertaError.textContent = err.message;
    alertaError.classList.add("visible");
    cuerpoReporte.innerHTML =
      `<tr><td colspan="7" class="vacio">${err.message}</td></tr>`;
  }
}

function pintarResumen(registros) {
  const totalRegistros = registros.length;
  const totalLitros = registros.reduce((s, r) => s + Number(r.cantidad_litros), 0);
  const promedio = totalRegistros ? totalLitros / totalRegistros : 0;
  const vacas = new Set(registros.map((r) => r.codigo_vaca)).size;

  document.getElementById("totalRegistros").textContent = totalRegistros;
  document.getElementById("totalLitros").textContent = totalLitros.toFixed(1) + " L";
  document.getElementById("promedioLitros").textContent = promedio.toFixed(1) + " L";
  document.getElementById("totalVacas").textContent = vacas;
}

function pintarReporte(registros) {
  if (!registros.length) {
    cuerpoReporte.innerHTML =
      '<tr><td colspan="7" class="vacio">No hay registros almacenados todavía.</td></tr>';
    return;
  }
  cuerpoReporte.innerHTML = registros
    .map(
      (r) => `
    <tr>
      <td>${escapar(r.codigo_vaca)}</td>
      <td>${escapar(r.nombre_vaca)}</td>
      <td>${escapar(r.raza || "-")}</td>
      <td>${formatearFecha(r.fecha)}</td>
      <td>${Number(r.cantidad_litros).toFixed(2)}</td>
      <td><span class="insignia insignia--turno">${escapar(r.turno)}</span></td>
      <td><span class="insignia insignia--activo">${escapar(r.estado)}</span></td>
    </tr>`
    )
    .join("");
}

function formatearFecha(valor) {
  const f = String(valor).slice(0, 10).split("-");
  return f.length === 3 ? `${f[2]}/${f[1]}/${f[0]}` : valor;
}
function escapar(texto) {
  const div = document.createElement("div");
  div.textContent = texto == null ? "" : texto;
  return div.innerHTML;
}
