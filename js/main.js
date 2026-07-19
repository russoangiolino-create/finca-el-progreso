/* =========================================================
   FINCA EL PROGRESO - JAVASCRIPT PRINCIPAL
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  inicializarMenuMovil();
  inicializarFadeInScroll();
  inicializarBotonArriba();
  inicializarFiltroGaleria();
  inicializarFormularioContacto();
  marcarAnioFooter();
});

/* =========================================================
   1. MENÚ HAMBURGUESA (MÓVIL)
   ========================================================= */
function inicializarMenuMovil() {
  const botonHamburguesa = document.querySelector(".boton-hamburguesa");
  const menuNav = document.querySelector(".menu-nav");
  const fondoOverlay = document.querySelector(".fondo-overlay");

  if (!botonHamburguesa || !menuNav) return;

  function abrirMenu() {
    botonHamburguesa.classList.add("activo");
    menuNav.classList.add("activo");
    if (fondoOverlay) fondoOverlay.classList.add("activo");
    botonHamburguesa.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  }

  function cerrarMenu() {
    botonHamburguesa.classList.remove("activo");
    menuNav.classList.remove("activo");
    if (fondoOverlay) fondoOverlay.classList.remove("activo");
    botonHamburguesa.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  botonHamburguesa.addEventListener("click", function () {
    const estaActivo = menuNav.classList.contains("activo");
    estaActivo ? cerrarMenu() : abrirMenu();
  });

  if (fondoOverlay) {
    fondoOverlay.addEventListener("click", cerrarMenu);
  }

  // Cierra el menú al seleccionar un enlace (móvil)
  const enlacesMenu = menuNav.querySelectorAll("a");
  enlacesMenu.forEach(function (enlace) {
    enlace.addEventListener("click", cerrarMenu);
  });

  // Cierra el menú si se redimensiona a escritorio
  window.addEventListener("resize", function () {
    if (window.innerWidth > 768) {
      cerrarMenu();
    }
  });
}

/* =========================================================
   2. ANIMACIÓN FADE-IN AL HACER SCROLL (Intersection Observer)
   ========================================================= */
function inicializarFadeInScroll() {
  const elementosFade = document.querySelectorAll(".fade-in");
  if (!elementosFade.length) return;

  const opciones = {
    root: null,
    rootMargin: "0px 0px -80px 0px",
    threshold: 0.1,
  };

  const observador = new IntersectionObserver(function (entradas, obs) {
    entradas.forEach(function (entrada) {
      if (entrada.isIntersecting) {
        entrada.target.classList.add("mostrar");
        obs.unobserve(entrada.target);
      }
    });
  }, opciones);

  elementosFade.forEach(function (elemento) {
    observador.observe(elemento);
  });
}

/* =========================================================
   3. BOTÓN VOLVER ARRIBA
   ========================================================= */
function inicializarBotonArriba() {
  const botonArriba = document.querySelector(".boton-arriba");
  if (!botonArriba) return;

  window.addEventListener("scroll", function () {
    if (window.scrollY > 400) {
      botonArriba.classList.add("visible");
    } else {
      botonArriba.classList.remove("visible");
    }
  });

  botonArriba.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

/* =========================================================
   4. FILTRO DE GALERÍA POR CATEGORÍA
   ========================================================= */
function inicializarFiltroGaleria() {
  const botonesFiltro = document.querySelectorAll(".filtro-boton");
  const itemsGaleria = document.querySelectorAll(".galeria-item");
  if (!botonesFiltro.length || !itemsGaleria.length) return;

  botonesFiltro.forEach(function (boton) {
    boton.addEventListener("click", function () {
      const categoria = boton.getAttribute("data-categoria");

      botonesFiltro.forEach(function (b) {
        b.classList.remove("activo");
      });
      boton.classList.add("activo");

      itemsGaleria.forEach(function (item) {
        if (categoria === "todas" || item.getAttribute("data-categoria") === categoria) {
          item.hidden = false;
        } else {
          item.hidden = true;
        }
      });
    });
  });
}

/* =========================================================
   5. VALIDACIÓN Y ENVÍO SIMULADO DEL FORMULARIO DE CONTACTO
   ========================================================= */
function inicializarFormularioContacto() {
  const formulario = document.querySelector("#formulario-contacto");
  if (!formulario) return;

  const mensajeExito = document.querySelector(".mensaje-exito");

  formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();

    let formularioValido = true;

    const nombre = formulario.querySelector("#campo-nombre");
    const correo = formulario.querySelector("#campo-correo");
    const telefono = formulario.querySelector("#campo-telefono");
    const mensaje = formulario.querySelector("#campo-mensaje");

    formularioValido = validarCampoTexto(nombre, 3) && formularioValido;
    formularioValido = validarCorreo(correo) && formularioValido;
    formularioValido = validarTelefono(telefono) && formularioValido;
    formularioValido = validarCampoTexto(mensaje, 10) && formularioValido;

    if (formularioValido) {
      formulario.reset();
      if (mensajeExito) {
        mensajeExito.classList.add("visible");
        mensajeExito.setAttribute("tabindex", "-1");
        mensajeExito.focus();
        mensajeExito.scrollIntoView({ behavior: "smooth", block: "center" });

        setTimeout(function () {
          mensajeExito.classList.remove("visible");
        }, 6000);
      }
    }
  });

  // Limpia el error al escribir de nuevo
  formulario.querySelectorAll("input, textarea").forEach(function (campo) {
    campo.addEventListener("input", function () {
      campo.closest(".campo-formulario").classList.remove("con-error");
    });
  });
}

function mostrarError(campo, mostrar) {
  const contenedor = campo.closest(".campo-formulario");
  if (!contenedor) return;
  contenedor.classList.toggle("con-error", mostrar);
}

function validarCampoTexto(campo, minimoCaracteres) {
  if (!campo) return true;
  const valor = campo.value.trim();
  const valido = valor.length >= minimoCaracteres;
  mostrarError(campo, !valido);
  return valido;
}

function validarCorreo(campo) {
  if (!campo) return true;
  const patronCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const valido = patronCorreo.test(campo.value.trim());
  mostrarError(campo, !valido);
  return valido;
}

function validarTelefono(campo) {
  if (!campo) return true;
  const patronTelefono = /^[0-9+\s()-]{9,}$/;
  const valido = patronTelefono.test(campo.value.trim());
  mostrarError(campo, !valido);
  return valido;
}

/* =========================================================
   6. AÑO ACTUAL EN EL FOOTER
   ========================================================= */
function marcarAnioFooter() {
  const spanAnio = document.querySelector("#anio-actual");
  if (spanAnio) {
    spanAnio.textContent = new Date().getFullYear();
  }
}
