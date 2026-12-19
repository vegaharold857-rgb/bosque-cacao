// =========================================================
// CARTA.JS — Filtros por categoría y buscador
// =========================================================

const lista = document.querySelector('#lista-productos');
const buscador = document.querySelector('#buscador');
const botonesFiltro = document.querySelectorAll('#filtros .pill');
const textoResultados = document.querySelector('#resultados');
const sinResultados = document.querySelector('#sin-resultados');

let categoriaActual = 'Todos';

// Quita tildes y pasa a minúsculas para comparar sin errores ("Limón" = "limon")
function normalizar(texto) {
  return texto.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

function aplicarFiltros() {
  const busqueda = normalizar(buscador.value.trim());

  const filtrados = PRODUCTOS.filter(function (producto) {
    const cumpleCategoria = categoriaActual === 'Todos' || producto.categoria === categoriaActual;
    const cumpleBusqueda = normalizar(producto.nombre + ' ' + producto.descripcion).includes(busqueda);
    return cumpleCategoria && cumpleBusqueda;
  });

  mostrarProductos(filtrados, lista);

  // Texto "6 sabores" / "1 sabor"
  textoResultados.textContent = filtrados.length === 1 ? '1 sabor' : filtrados.length + ' sabores';

  // Mensaje cuando no hay resultados
  sinResultados.hidden = filtrados.length > 0;
}

// Clic en un botón de categoría
botonesFiltro.forEach(function (boton) {
  boton.setAttribute('aria-pressed', boton.classList.contains('activo'));
  boton.addEventListener('click', function () {
    botonesFiltro.forEach(function (b) {
      b.classList.remove('activo');
      b.setAttribute('aria-pressed', 'false');
    });
    boton.classList.add('activo');
    boton.setAttribute('aria-pressed', 'true');
    categoriaActual = boton.dataset.categoria;
    aplicarFiltros();
  });
});

// Cada vez que se escribe en el buscador
buscador.addEventListener('input', aplicarFiltros);

// Mostrar todos al cargar la página
aplicarFiltros();
