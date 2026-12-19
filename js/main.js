// =========================================================
// MAIN.JS — Funciones que usan TODAS las páginas
// - Carrito guardado en localStorage (se mantiene al cambiar de página)
// - Contador del carrito en el header
// - Dibujar tarjetas de producto
// - Aviso "Agregado al carrito"
// =========================================================

// ---------- Formato de precio: 14 -> "S/ 14.00" ----------
function formatoSoles(numero) {
  return 'S/ ' + numero.toFixed(2);
}

// Escapa texto para usarlo dentro de innerHTML (datos de localStorage o del usuario)
function escaparHTML(texto) {
  return String(texto).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

// ---------- CARRITO ----------
// El carrito es un arreglo de objetos: { id, nombre, detalle, precio, imagen, cantidad }
// localStorage solo guarda texto, por eso usamos JSON.stringify y JSON.parse.

// Si el texto guardado no es válido o localStorage está bloqueado, devuelve [].
function obtenerCarrito() {
  try {
    const guardado = JSON.parse(localStorage.getItem('carrito'));
    if (!Array.isArray(guardado)) return [];
    return guardado.filter(function (p) {
      return p && typeof p.id === 'string' && typeof p.nombre === 'string' &&
        Number.isFinite(p.precio) && p.precio >= 0 &&
        Number.isInteger(p.cantidad) && p.cantidad >= 1;
    });
  } catch (error) {
    return [];
  }
}

let avisoGuardadoMostrado = false;

function guardarCarrito(carrito) {
  try {
    localStorage.setItem('carrito', JSON.stringify(carrito));
  } catch (error) {
    if (!avisoGuardadoMostrado) {
      avisoGuardadoMostrado = true;
      mostrarAviso('No pudimos guardar tu carrito en este navegador.');
    }
  }
  actualizarContador();
}

function agregarAlCarrito(item) {
  const carrito = obtenerCarrito();
  const existente = carrito.find(function (p) { return p.id === item.id; });

  if (existente) {
    existente.cantidad = existente.cantidad + 1;   // ya estaba: sumamos uno
  } else {
    item.cantidad = 1;
    carrito.push(item);                            // es nuevo: lo agregamos
  }

  guardarCarrito(carrito);
  mostrarAviso(item.nombre + ' se agregó al carrito');
}

// Suma las cantidades de todos los productos
function contarUnidades() {
  return obtenerCarrito().reduce(function (total, p) { return total + p.cantidad; }, 0);
}

function actualizarContador() {
  const contador = document.querySelector('#cart-count');
  if (contador) {
    contador.textContent = contarUnidades();
  }
}

// ---------- AVISO (toast) ----------
let temporizadorAviso;

function mostrarAviso(texto) {
  let aviso = document.querySelector('.toast');

  // Si el aviso no existe todavía, lo creamos una sola vez
  if (!aviso) {
    aviso = document.createElement('div');
    aviso.className = 'toast';
    aviso.setAttribute('role', 'status');
    document.body.appendChild(aviso);

    // Mientras el ratón o el teclado están sobre el aviso, no se oculta (da tiempo a pulsar "Ver carrito")
    aviso.addEventListener('mouseenter', function () { clearTimeout(temporizadorAviso); });
    aviso.addEventListener('focusin', function () { clearTimeout(temporizadorAviso); });
    aviso.addEventListener('mouseleave', function () { ocultarAvisoLuego(aviso); });
    aviso.addEventListener('focusout', function () { ocultarAvisoLuego(aviso); });
  }

  // textContent: el texto puede venir del usuario (p. ej. login) y no debe interpretarse como HTML
  const enlace = document.createElement('a');
  enlace.href = 'carrito.html';
  enlace.textContent = 'Ver carrito';
  aviso.textContent = texto + ' ';
  aviso.appendChild(enlace);
  // Quitar, forzar un repintado (offsetWidth) y volver a poner la clase reinicia la animación de entrada
  aviso.classList.remove('visible');
  void aviso.offsetWidth;
  aviso.classList.add('visible');
  ocultarAvisoLuego(aviso);
}

function ocultarAvisoLuego(aviso) {
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(function () {
    aviso.classList.remove('visible');
  }, 5000);
}

// ---------- TARJETA DE PRODUCTO ----------
// Devuelve el HTML de una tarjeta usando template literals (comillas invertidas).
function crearTarjeta(producto) {
  // "Más vendido" -> "mas-vendido" para la clase CSS de la etiqueta
  const claseEtiqueta = producto.etiqueta
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(' ', '-');

  const etiqueta = producto.etiqueta
    ? `<span class="badge badge-${claseEtiqueta}">${producto.etiqueta}</span>`
    : '';

  return `
    <article class="card">
      <div class="card-img">
        <img src="${producto.imagen}" alt="${producto.nombre}">
        ${etiqueta}
      </div>
      <div class="card-body">
        <span class="eyebrow">${producto.categoria}</span>
        <h3>${producto.nombre}</h3>
        <p class="card-desc">${producto.descripcion}</p>
        <div class="card-footer">
          <span class="precio">${formatoSoles(producto.precio)}</span>
          <button class="btn btn-comprar" data-id="${producto.id}">+ Agregar</button>
        </div>
      </div>
    </article>
  `;
}

// Dibuja una lista de productos dentro de un contenedor
function mostrarProductos(lista, contenedor) {
  contenedor.innerHTML = lista.map(crearTarjeta).join('');
}

// Un solo "escuchador" para todos los botones "+ Agregar" de la página
// (funciona aunque las tarjetas se vuelvan a dibujar con los filtros)
document.addEventListener('click', function (evento) {
  const boton = evento.target.closest('.btn-comprar[data-id]');
  if (!boton) return;

  const producto = PRODUCTOS.find(function (p) { return p.id === boton.dataset.id; });
  if (!producto) return;

  agregarAlCarrito({
    id: producto.id,
    nombre: producto.nombre,
    detalle: 'Tarrina individual',
    precio: producto.precio,
    imagen: producto.imagen
  });

  // Pequeña confirmación en el mismo botón
  boton.textContent = '✓ Agregado';
  setTimeout(function () { boton.textContent = '+ Agregar'; }, 1400);
});

// Al cargar cualquier página, mostramos cuántos productos hay en el carrito
actualizarContador();
