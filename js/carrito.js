// =========================================================
// CARRITO.JS — Carrito y pago en 4 pasos
// 1 Carrito → 2 Entrega → 3 Pago → 4 Confirmación
// =========================================================

const COSTO_DELIVERY = 6;
const MINIMO_ENVIO_GRATIS = 50;

let pasoActual = 1;

// Atajo para no escribir document.querySelector a cada rato
const $ = function (selector) { return document.querySelector(selector); };

const titulos = ['Tu carrito', 'Datos de entrega', 'Pago', 'Confirmación'];
const textosBoton = ['Continuar con la entrega →', 'Continuar al pago →', 'Pagar'];

// ---------- CÁLCULOS ----------
function modoEntrega() {
  return document.querySelector('input[name="modo"]:checked').value;   // "delivery" o "recojo"
}

function metodoPago() {
  return document.querySelector('input[name="pago"]:checked').value;   // "Yape", "Plin", ...
}

function calcularTotales() {
  const carrito = obtenerCarrito();
  const subtotal = carrito.reduce(function (suma, p) { return suma + p.precio * p.cantidad; }, 0);

  const envioGratis = $('#cli-distrito').value === 'Miraflores' && subtotal >= MINIMO_ENVIO_GRATIS;
  const envio = subtotal > 0 && modoEntrega() === 'delivery' && !envioGratis ? COSTO_DELIVERY : 0;   // sin productos no se cobra envío

  return { subtotal: subtotal, envio: envio, envioGratis: envioGratis, total: subtotal + envio };
}

// ---------- PASO 1: LISTA DEL CARRITO ----------
function mostrarCarrito() {
  const carrito = obtenerCarrito();

  $('#lista-carrito').innerHTML = carrito.map(function (p, indice) {
    return `
      <div class="item-carrito">
        <img src="${escaparHTML(p.imagen)}" alt="">
        <div class="item-info">
          <strong>${escaparHTML(p.nombre)}</strong>
          <small>${escaparHTML(p.detalle || '')}</small>
          <button class="btn-quitar" data-quitar="${indice}">Quitar</button>
        </div>
        <div class="cantidad">
          <button data-menos="${indice}" aria-label="Quitar una unidad">−</button>
          <span>${p.cantidad}</span>
          <button data-mas="${indice}" aria-label="Agregar una unidad">+</button>
        </div>
        <span class="item-total">${formatoSoles(p.precio * p.cantidad)}</span>
      </div>
    `;
  }).join('');

  $('#carrito-vacio').hidden = carrito.length > 0;
  actualizarResumen();
}

// Botones +, − y Quitar (un solo escuchador para toda la lista)
$('#lista-carrito').addEventListener('click', function (evento) {
  const boton = evento.target;
  const carrito = obtenerCarrito();

  if (boton.dataset.mas !== undefined) {
    carrito[boton.dataset.mas].cantidad++;
  } else if (boton.dataset.menos !== undefined) {
    const indice = boton.dataset.menos;
    if (carrito[indice].cantidad > 1) carrito[indice].cantidad--;
    else carrito.splice(indice, 1);              // con 1 unidad, "−" quita el producto
  } else if (boton.dataset.quitar !== undefined) {
    carrito.splice(boton.dataset.quitar, 1);   // elimina 1 elemento en esa posición
  } else {
    return;
  }

  guardarCarrito(carrito);
  mostrarCarrito();
});

// ---------- RESUMEN LATERAL ----------
function actualizarResumen() {
  const t = calcularTotales();

  $('#res-unidades').textContent = 'Productos (' + contarUnidades() + ')';
  $('#res-subtotal').textContent = formatoSoles(t.subtotal);
  $('#res-envio-texto').textContent = modoEntrega() === 'delivery' ? 'Delivery' : 'Recojo en tienda';
  $('#res-envio').textContent = t.envio ? formatoSoles(t.envio) : 'Gratis';
  $('#res-total').textContent = formatoSoles(t.total);
  $('#texto-envio').textContent = t.envioGratis ? 'gratis por tu compra' : formatoSoles(COSTO_DELIVERY);
  $('#texto-paga').textContent = 'Paga ' + formatoSoles(t.total) + ' con ' + metodoPago();
}

// ---------- PASO 2: ENTREGA ----------
function mostrarCamposEntrega() {
  const esDelivery = modoEntrega() === 'delivery';
  $('#datos-direccion').hidden = !esDelivery;
  $('#info-recojo').hidden = esDelivery;
  actualizarResumen();
}

$('#paso-2').addEventListener('change', mostrarCamposEntrega);

function marcarError(id, texto) {
  const campo = $('#' + id);
  $('#error-' + id).textContent = texto;
  campo.closest('.campo').classList.toggle('con-error', texto !== '');

  if (texto !== '') campo.setAttribute('aria-invalid', 'true');
  else campo.removeAttribute('aria-invalid');

  // Enlaza el campo con su mensaje, conservando otros aria-describedby
  const ids = (campo.getAttribute('aria-describedby') || '').split(' ').filter(Boolean);
  if (!ids.includes('error-' + id)) campo.setAttribute('aria-describedby', ids.concat('error-' + id).join(' '));
}

// Mueve el foco al primer campo con error dentro del paso actual
function enfocarPrimerError() {
  const campo = $('#paso-' + pasoActual).querySelector('[aria-invalid="true"]');
  if (campo) campo.focus();
}

function validarEntrega() {
  let valido = true;
  const nombre = $('#cli-nombre').value.trim();
  const celular = $('#cli-celular').value.replace(/\s/g, '');   // quitamos espacios
  const direccion = $('#cli-direccion').value.trim();

  if (nombre.length < 2) { marcarError('cli-nombre', 'Escribe tu nombre.'); valido = false; }
  else marcarError('cli-nombre', '');

  // Celular peruano: empieza en 9 y tiene 9 dígitos
  if (!/^9\d{8}$/.test(celular)) { marcarError('cli-celular', 'Ingresa un celular de 9 dígitos.'); valido = false; }
  else marcarError('cli-celular', '');

  if (modoEntrega() === 'delivery' && direccion.length < 5) {
    marcarError('cli-direccion', 'Indica la dirección de entrega.'); valido = false;
  } else marcarError('cli-direccion', '');

  if (!valido) enfocarPrimerError();
  return valido;
}

// ---------- PASO 3: PAGO ----------
function mostrarInfoPago() {
  const metodo = metodoPago();
  const esBilletera = metodo === 'Yape' || metodo === 'Plin';

  $('#info-billetera').hidden = !esBilletera;
  $('#info-tarjeta').hidden = metodo !== 'Tarjeta';
  $('#info-efectivo').hidden = metodo !== 'Efectivo';
  $('#texto-qr').textContent = '[QR de ' + metodo + ']';

  const total = formatoSoles(calcularTotales().total);
  $('#btn-siguiente').textContent = metodo === 'Tarjeta' ? 'Ir a la pasarela · ' + total : 'Pagar ' + total;
  actualizarResumen();
}

$('#paso-3').addEventListener('change', mostrarInfoPago);

function validarPago() {
  const metodo = metodoPago();
  if (metodo !== 'Yape' && metodo !== 'Plin') return true;

  const codigo = $('#cod-operacion').value.trim();
  if (!/^\d{6,}$/.test(codigo)) {
    marcarError('cod-operacion', 'Ingresa el código de operación (6 dígitos o más).');
    enfocarPrimerError();
    return false;
  }
  marcarError('cod-operacion', '');
  return true;
}

// ---------- PASO 4: CONFIRMACIÓN ----------
function confirmarPedido() {
  const carrito = obtenerCarrito();
  const t = calcularTotales();
  const codigo = 'BC-' + Math.floor(1000 + Math.random() * 9000);
  const nombre = $('#cli-nombre').value.trim();
  const metodo = metodoPago();

  const entrega = modoEntrega() === 'delivery'
    ? 'Delivery · ' + $('#cli-direccion').value.trim() + ', ' + $('#cli-distrito').value
    : 'Recojo en tienda · Miraflores';

  let pago = metodo;
  if (metodo === 'Yape' || metodo === 'Plin') pago += ' · op. ' + $('#cod-operacion').value.trim();

  $('#texto-gracias').textContent = '¡Pedido confirmado, ' + nombre.split(' ')[0] + '!';
  $('#texto-codigo').textContent = 'Código de pedido ' + codigo + ' · ' +
    (modoEntrega() === 'delivery' ? 'llega en 30–45 min' : 'listo para recoger en 15 min');
  $('#conf-entrega').textContent = entrega;
  $('#conf-pago').textContent = pago;
  $('#conf-total').textContent = formatoSoles(t.total);

  // Mensaje de WhatsApp con el detalle del pedido
  const productos = carrito.map(function (p) { return p.cantidad + 'x ' + p.nombre; }).join(', ');
  const mensaje = 'Hola Bosque & Cacao, soy ' + nombre + '. Pedido ' + codigo + ': ' + productos +
                  '. Total ' + formatoSoles(t.total) + ' (' + pago + '). ' + entrega + '.';
  $('#btn-whatsapp').href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(mensaje);

  // Vaciamos el carrito: el pedido ya se hizo
  guardarCarrito([]);
}

// ---------- NAVEGACIÓN ENTRE PASOS ----------
let cargaInicial = true;   // la primera llamada no debe robar el foco

function irAlPaso(numero) {
  pasoActual = numero;

  // Mostrar solo el paso actual
  for (let i = 1; i <= 4; i++) {
    $('#paso-' + i).hidden = i !== numero;
  }

  // Indicador de pasos
  document.querySelectorAll('#stepper li').forEach(function (li) {
    const paso = Number(li.dataset.paso);
    li.classList.toggle('hecho', paso < numero);
    li.classList.toggle('actual', paso === numero);
    if (paso === numero) li.setAttribute('aria-current', 'step');
    else li.removeAttribute('aria-current');
    li.querySelector('.circulo').textContent = paso < numero ? '✓' : paso;
  });

  $('#titulo-paso').textContent = titulos[numero - 1];
  if (!cargaInicial) {
    // Anuncia el cambio de paso moviendo el foco al título
    $('#titulo-paso').setAttribute('tabindex', '-1');
    $('#titulo-paso').focus();
  }
  $('#acciones').hidden = numero === 4;
  $('#btn-volver').hidden = numero === 1;
  $('#btn-siguiente').textContent = textosBoton[numero - 1];

  if (numero === 3) mostrarInfoPago();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

$('#btn-siguiente').addEventListener('click', function () {
  if (pasoActual === 1) {
    if (obtenerCarrito().length === 0) { mostrarAviso('Tu carrito está vacío.'); return; }
    irAlPaso(2);
  } else if (pasoActual === 2) {
    if (validarEntrega()) irAlPaso(3);
  } else if (pasoActual === 3) {
    if (validarPago()) {
      confirmarPedido();
      irAlPaso(4);
    }
  }
});

$('#btn-volver').addEventListener('click', function () {
  irAlPaso(pasoActual - 1);
});

// ---------- AL CARGAR LA PÁGINA ----------
mostrarCarrito();
mostrarCamposEntrega();
irAlPaso(1);
cargaInicial = false;
