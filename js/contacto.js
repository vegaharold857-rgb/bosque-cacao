// =========================================================
// CONTACTO.JS — Validación del formulario de contacto
// =========================================================

const form = document.querySelector('#form-contacto');
const mensajeOk = document.querySelector('#mensaje-ok');

// Muestra (o borra) el error de un campo
function marcarError(id, texto) {
  const campo = document.querySelector('#' + id);
  document.querySelector('#error-' + id).textContent = texto;
  campo.closest('.campo').classList.toggle('con-error', texto !== '');

  if (texto !== '') campo.setAttribute('aria-invalid', 'true');
  else campo.removeAttribute('aria-invalid');

  // Enlaza el campo con su mensaje, conservando otros aria-describedby
  const ids = (campo.getAttribute('aria-describedby') || '').split(' ').filter(Boolean);
  if (!ids.includes('error-' + id)) campo.setAttribute('aria-describedby', ids.concat('error-' + id).join(' '));
}

function esCorreoValido(correo) {
  // algo@algo.algo
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo);
}

form.addEventListener('submit', function (evento) {
  evento.preventDefault();   // evita que la página se recargue

  const nombre = document.querySelector('#nombre').value.trim();
  const correo = document.querySelector('#correo').value.trim();
  const asunto = document.querySelector('#asunto').value;
  const mensaje = document.querySelector('#mensaje').value.trim();
  const acepto = document.querySelector('#acepto').checked;

  let valido = true;

  if (nombre.length < 2) { marcarError('nombre', 'Escribe tu nombre.'); valido = false; }
  else marcarError('nombre', '');

  if (!esCorreoValido(correo)) { marcarError('correo', 'Ingresa un correo válido.'); valido = false; }
  else marcarError('correo', '');

  if (asunto === '') { marcarError('asunto', 'Elige un motivo.'); valido = false; }
  else marcarError('asunto', '');

  if (mensaje.length < 10) { marcarError('mensaje', 'El mensaje debe tener al menos 10 caracteres.'); valido = false; }
  else marcarError('mensaje', '');

  if (!acepto) { marcarError('acepto', 'Debes aceptar la política de privacidad.'); valido = false; }
  else marcarError('acepto', '');

  if (!valido) {
    mensajeOk.hidden = true;
    form.querySelector('[aria-invalid="true"]').focus();   // primer campo con error
    return;
  }

  // Todo correcto: mostramos el mensaje y limpiamos el formulario
  mensajeOk.textContent = '¡Gracias, ' + nombre.split(' ')[0] + '! Recibimos tu mensaje y te escribiremos pronto.';
  mensajeOk.hidden = false;
  form.reset();
});
