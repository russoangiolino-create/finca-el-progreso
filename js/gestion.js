/* =========================================================
   FINCA EL PROGRESO - GESTIÓN DE PRODUCCIÓN (CRUD)
   Consume la API REST /api/produccion y /api/ganado
   ========================================================= */

const API = "/api/produccion";
const API_GANADO = "/api/ganado";

const form = document.getElementById("formProduccion");
const selGanado = document.getElementById("ganado_id");
const cuerpoTabla = document.getElementById("cuerpoTabla");
const alertaExito = document.getElementById("alertaExito");
const alertaError = document.getElementById("alertaError");
const btnCancelar = document.getElementById("btnCancelar");
const btnGuardar = document.getElementById("btnGuardar");
const tituloFormulario = document.getElementById("tituloFormulario");
const campoId = document.getElementById("registroId");

document.addEventListener("DOMContentLoaded", () => {
  cargarGanado();
  cargarRegistros();

  form.addEventListener("submit", guardar);
  btnCancelar.addEventListener("click", salirDeEdicion);

  // Limpia el error de un campo cuando el usuario lo corrige
  form.querySelectorAll("input, select, textarea").forEach((campo) => {
    campo.addEventListener("input", () => limpiarError(campo));
  });
});

/* ---------- Utilidades de mensajes ---------- */
function mostrarAlerta(elemento, texto) {
  ocultarAlertas();
  elemento.textContent = texto;
  elemento.classList.add("visible");
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (elemento === alertaExito) {
    setTimeout(() => elemento.classList.remove("visible"), 5000);
  }
}
function ocultarAlertas() {
  alertaExito.classList.remove("visible");
  alertaError.classList.remove("visible");
}
function marcarError(nombreCampo, texto) {
  const span = form.querySelector(`[data-error="${nombreCampo}"]`);
  const campo = document.getElementById(nombreCampo);
  if (span) span.textContent = texto;
  if (campo) campo.closest(".campo-app").classList.add("con-error");
}
function limpiarError(campo) {
  const contenedor = campo.closest(".campo-app");
  if (!contenedor) return;
  contenedor.classList.remove("con-error");
  const span = contenedor.querySelector(".campo-app__error");
  if (span) span.textContent = "";
}
function limpiarTodosLosErrores() {
  form.querySelectorAll(".campo-app").forEach((c) => c.classList.remove("con-error"));
  form.querySelectorAll(".campo-app__error").forEach((s) => (s.textContent = ""));
}

/* ---------- Cargar el hato en el <select> ---------- */
async function cargarGanado() {
  try {
    const res = await fetch(API_GANADO);
    if (!res.ok) throw new Error("No se pudo cargar el hato.");
    const ganado = await res.json();
    selGanado.innerHTML = '<option value="">Selecciona una vaca...</option>';
    ganado.forEach((g) => {
      const op = document.createElement("option");
      op.value = g.id;
      op.textContent = `${g.codigo} - ${g.nombre}`;
      selGanado.appendChild(op);
    });
  } catch (err) {
    mostrarAlerta(alertaError, err.message);
  }
}

/* ---------- Listar registros ---------- */
async function cargarRegistros() {
  try {
    const res = await fetch(API);
    if (!res.ok) throw new Error("No se pudieron cargar los registros.");
    const registros = await res.json();
    pintarTabla(registros);
  } catch (err) {
    cuerpoTabla.innerHTML =
      `<tr><td colspan="6" class="vacio">${err.message}</td></tr>`;
  }
}

function pintarTabla(registros) {
  if (!registros.length) {
    cuerpoTabla.innerHTML =
      '<tr><td colspan="6" class="vacio">Aún no hay registros. Agrega el primero.</td></tr>';
    return;
  }
  cuerpoTabla.innerHTML = registros
    .map(
      (r) => `
    <tr>
      <td>${escapar(r.codigo_vaca)}</td>
      <td>${escapar(r.nombre_vaca)}</td>
      <td>${formatearFecha(r.fecha)}</td>
      <td>${Number(r.cantidad_litros).toFixed(2)}</td>
      <td><span class="insignia insignia--turno">${escapar(r.turno)}</span></td>
      <td class="acciones">
        <button class="boton boton-tierra boton-sm" data-editar="${r.id}">Editar</button>
        <button class="boton boton-peligro boton-sm" data-eliminar="${r.id}">Eliminar</button>
      </td>
    </tr>`
    )
    .join("");

  cuerpoTabla.querySelectorAll("[data-editar]").forEach((b) =>
    b.addEventListener("click", () => editar(b.dataset.editar))
  );
  cuerpoTabla.querySelectorAll("[data-eliminar]").forEach((b) =>
    b.addEventListener("click", () => eliminar(b.dataset.eliminar))
  );
}

/* ---------- Validación del lado del cliente ---------- */
function validarFormulario(datos) {
  limpiarTodosLosErrores();
  let valido = true;

  if (!datos.ganado_id) {
    marcarError("ganado_id", "Selecciona una vaca.");
    valido = false;
  }
  if (!datos.fecha) {
    marcarError("fecha", "La fecha es obligatoria.");
    valido = false;
  }
  const litros = parseFloat(datos.cantidad_litros);
  if (datos.cantidad_litros === "" || Number.isNaN(litros)) {
    marcarError("cantidad_litros", "Ingresa un número válido.");
    valido = false;
  } else if (litros <= 0 || litros > 100) {
    marcarError("cantidad_litros", "Debe estar entre 0.1 y 100 litros.");
    valido = false;
  }
  if (!datos.turno) {
    marcarError("turno", "Selecciona un turno.");
    valido = false;
  }
  if (datos.observaciones && datos.observaciones.length > 250) {
    marcarError("observaciones", "Máximo 250 caracteres.");
    valido = false;
  }
  return valido;
}

/* ---------- Crear / Actualizar ---------- */
async function guardar(evento) {
  evento.preventDefault();
  ocultarAlertas();

  const datos = {
    ganado_id: selGanado.value,
    fecha: document.getElementById("fecha").value,
    cantidad_litros: document.getElementById("cantidad_litros").value,
    turno: document.getElementById("turno").value,
    observaciones: document.getElementById("observaciones").value.trim(),
  };

  if (!validarFormulario(datos)) {
    mostrarAlerta(alertaError, "Revisa los campos marcados en rojo.");
    return;
  }

  const id = campoId.value;
  const editando = Boolean(id);
  btnGuardar.disabled = true;

  try {
    const res = await fetch(editando ? `${API}/${id}` : API, {
      method: editando ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    });
    const resultado = await res.json();
    if (!res.ok) throw new Error(resultado.error || "No se pudo guardar.");

    mostrarAlerta(alertaExito, resultado.mensaje || "Registro guardado.");
    salirDeEdicion();
    cargarRegistros();
  } catch (err) {
    mostrarAlerta(alertaError, err.message);
  } finally {
    btnGuardar.disabled = false;
  }
}

/* ---------- Editar (precargar formulario) ---------- */
async function editar(id) {
  ocultarAlertas();
  try {
    const res = await fetch(`${API}/${id}`);
    if (!res.ok) throw new Error("No se pudo cargar el registro.");
    const r = await res.json();

    campoId.value = r.id;
    selGanado.value = r.ganado_id;
    document.getElementById("fecha").value = String(r.fecha).slice(0, 10);
    document.getElementById("cantidad_litros").value = r.cantidad_litros;
    document.getElementById("turno").value = r.turno;
    document.getElementById("observaciones").value = r.observaciones || "";

    tituloFormulario.textContent = `Editar registro #${r.id}`;
    btnGuardar.textContent = "Actualizar registro";
    btnCancelar.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (err) {
    mostrarAlerta(alertaError, err.message);
  }
}

function salirDeEdicion() {
  form.reset();
  campoId.value = "";
  tituloFormulario.textContent = "Registrar producción";
  btnGuardar.textContent = "Guardar registro";
  btnCancelar.hidden = true;
  limpiarTodosLosErrores();
}

/* ---------- Eliminar ---------- */
async function eliminar(id) {
  if (!confirm("¿Eliminar este registro de producción? Esta acción no se puede deshacer.")) {
    return;
  }
  try {
    const res = await fetch(`${API}/${id}`, { method: "DELETE" });
    const resultado = await res.json();
    if (!res.ok) throw new Error(resultado.error || "No se pudo eliminar.");
    mostrarAlerta(alertaExito, resultado.mensaje || "Registro eliminado.");
    cargarRegistros();
  } catch (err) {
    mostrarAlerta(alertaError, err.message);
  }
}

/* ---------- Helpers ---------- */
function formatearFecha(valor) {
  const f = String(valor).slice(0, 10).split("-");
  return f.length === 3 ? `${f[2]}/${f[1]}/${f[0]}` : valor;
}
function escapar(texto) {
  const div = document.createElement("div");
  div.textContent = texto == null ? "" : texto;
  return div.innerHTML;
}
