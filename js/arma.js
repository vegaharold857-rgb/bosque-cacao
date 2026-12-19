// =========================================================
// ARMA.JS — Configurador "Arma tu helado"
// Lee las opciones marcadas en el formulario y calcula el precio.
// =========================================================

const PRECIO_BASE = 16;      // incluye 2 sabores
const EXTRA_WAFFLE = 3;
const PRECIO_TOPPING = 2;
const MAX_SABORES = 2;

const formulario = document.querySelector('#form-armar');
const botonAgregar = document.querySelector('#btn-agregar');

// Devuelve los valores de los checkboxes marcados con ese nombre
function valoresMarcados(nombre) {
  const marcados = formulario.querySelectorAll('input[name="' + nombre + '"]:checked');
  return Array.from(marcados).map(function (input) { return input.value; });
}

function calcularHelado() {
  const base = formulario.querySelector('input[name="base"]:checked').value;
  const sabores = valoresMarcados('sabor');
  const toppings = valoresMarcados('topping');

  let total = PRECIO_BASE + toppings.length * PRECIO_TOPPING;
  if (base === 'Vaso waffle') {
    total = total + EXTRA_WAFFLE;
  }

  return { base: base, sabores: sabores, toppings: toppings, total: total };
}

function actualizarResumen() {
  const helado = calcularHelado();

  document.querySelector('#res-base').textContent = helado.base;
  document.querySelector('#res-sabores').textContent = helado.sabores.length ? helado.sabores.join(' + ') : '—';
  document.querySelector('#res-toppings').textContent = helado.toppings.length ? helado.toppings.join(', ') : 'Sin toppings';
  document.querySelector('#res-total').textContent = formatoSoles(helado.total);
  document.querySelector('#contador-sabores').textContent = helado.sabores.length + ' de 2 seleccionados';

  // Solo se puede agregar con exactamente 2 sabores
  const listo = helado.sabores.length === MAX_SABORES;
  botonAgregar.disabled = !listo;
  botonAgregar.textContent = listo ? 'Agregar al carrito +' : 'Elige 2 sabores para continuar';
}

// Cualquier cambio en el formulario actualiza el resumen
formulario.addEventListener('change', function (evento) {
  // Si marcan un tercer sabor, desmarcamos ese mismo y avisamos
  if (evento.target.name === 'sabor' && valoresMarcados('sabor').length > MAX_SABORES) {
    evento.target.checked = false;
    mostrarAviso('Solo puedes elegir 2 sabores. Quita uno para cambiarlo.');
  }
  actualizarResumen();
});

botonAgregar.addEventListener('click', function () {
  const helado = calcularHelado();
  const detalle = helado.base + ' · ' + helado.sabores.join(' + ') +
                  (helado.toppings.length ? ' · ' + helado.toppings.join(', ') : '');

  agregarAlCarrito({
    id: 'arma-' + Date.now(),          // id único: cada creación es distinta
    nombre: 'Mi helado personalizado',
    detalle: detalle,
    precio: helado.total,
    imagen: 'img/creacion.jpg'
  });

  document.querySelector('#nota').innerHTML = '¡Listo! <a href="carrito.html">Ver carrito y pagar ↗</a>';
});

actualizarResumen();
