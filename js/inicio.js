// =========================================================
// INICIO.JS — Página de inicio
// 1) Muestra los 3 sabores favoritos
// 2) Contador regresivo de la promoción 2x1
// =========================================================

// ---------- 1. Favoritos ----------
const idsFavoritos = ['pistacho', 'chocolate', 'mango'];

const favoritos = PRODUCTOS.filter(function (producto) {
  return idsFavoritos.includes(producto.id);
});

mostrarProductos(favoritos, document.querySelector('#favoritos'));

// ---------- 2. Contador regresivo ----------
let segundosRestantes = 2 * 3600 + 15 * 60 + 30;   // 2 h 15 min 30 s
const contador = document.querySelector('#contador');

// Agrega un 0 adelante: 5 -> "05"
function dosDigitos(numero) {
  return String(numero).padStart(2, '0');
}

function actualizarReloj() {
  const horas = Math.floor(segundosRestantes / 3600);
  const minutos = Math.floor((segundosRestantes % 3600) / 60);
  const segundos = segundosRestantes % 60;

  contador.textContent = dosDigitos(horas) + ':' + dosDigitos(minutos) + ':' + dosDigitos(segundos);

  if (segundosRestantes > 0) {
    segundosRestantes--;
  } else {
    clearInterval(intervalo);
    contador.textContent = '¡Terminó!';
  }
}

actualizarReloj();
const intervalo = setInterval(actualizarReloj, 1000);   // se ejecuta cada 1 segundo

// ---------- 3. Pop-up navideño (una vez por sesión) ----------
const popupNavidad = document.querySelector('#popup-navidad');
let popupVisto = false;
try {
  popupVisto = sessionStorage.getItem('popupNavidadVisto') === '1';
  sessionStorage.setItem('popupNavidadVisto', '1');
} catch (e) { /* sin sessionStorage: se muestra igual */ }

// Si se quita el <dialog> de index.html (fin de temporada), esta sección no hace nada
if (popupNavidad) {
  if (!popupVisto) popupNavidad.showModal();

  // Clic en el fondo (backdrop): el target es el propio <dialog>
  popupNavidad.addEventListener('click', function (evento) {
    if (evento.target === popupNavidad) popupNavidad.close();
  });
}
