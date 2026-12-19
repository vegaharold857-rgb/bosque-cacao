// Inicio de sesión simulado: el diálogo se crea por JS y solo guarda el nombre visible.
// shortcut: login y registro simulados en el navegador (sin servidor; no se guardan cuentas); reemplazar por autenticación real cuando exista backend
(function () {
  var CLAVE = 'sesion';
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var boton = document.getElementById('abrir-login');
  if (!boton) return;

  var nombre = '';
  try { nombre = localStorage.getItem(CLAVE) || ''; } catch (e) { /* sin almacenamiento: solo en memoria */ }

  var dialogo = document.createElement('dialog');
  dialogo.id = 'modal-login';
  dialogo.className = 'login-modal';
  dialogo.setAttribute('aria-labelledby', 'titulo-login');
  dialogo.innerHTML =
    '<button type="button" class="login-cerrar" aria-label="Cerrar">&times;</button>' +
    '<div id="vista-login">' +
    '<span class="eyebrow">Bosque &amp; Cacao</span>' +
    '<h2 id="titulo-login">Iniciar sesión</h2>' +
    '<p class="lead">Ven y prueba nuestros nuevos sabores.</p>' +
    '<form novalidate>' +
      '<div class="campo"><label for="login-correo">Correo</label>' +
        '<input type="email" id="login-correo" autocomplete="email" aria-describedby="error-login-correo">' +
        '<span class="error" id="error-login-correo"></span></div>' +
      '<div class="campo"><label for="login-clave">Contraseña</label>' +
        '<input type="password" id="login-clave" autocomplete="current-password" aria-describedby="error-login-clave">' +
        '<span class="error" id="error-login-clave"></span></div>' +
      '<button type="submit" class="btn btn-verde">Entrar</button>' +
      '<p class="login-mensaje" role="status"></p>' +
      '<p class="login-alterna">¿No tienes cuenta? <button type="button" class="btn-enlace" data-vista="registro">Crea una</button></p>' +
    '</form></div>' +
    '<div id="vista-registro" hidden>' +
    '<span class="eyebrow">Bosque &amp; Cacao</span>' +
    '<h2 id="titulo-registro">Crear cuenta</h2>' +
    '<p class="lead">Únete y entérate primero de nuestros sabores de temporada.</p>' +
    '<form novalidate>' +
      '<div class="campo"><label for="reg-nombre">Nombre</label>' +
        '<input type="text" id="reg-nombre" autocomplete="name" aria-describedby="error-reg-nombre">' +
        '<span class="error" id="error-reg-nombre"></span></div>' +
      '<div class="campo"><label for="reg-correo">Correo</label>' +
        '<input type="email" id="reg-correo" autocomplete="email" aria-describedby="error-reg-correo">' +
        '<span class="error" id="error-reg-correo"></span></div>' +
      '<div class="campo"><label for="reg-clave">Contraseña</label>' +
        '<input type="password" id="reg-clave" autocomplete="new-password" aria-describedby="error-reg-clave">' +
        '<span class="error" id="error-reg-clave"></span></div>' +
      '<div class="campo"><label for="reg-clave2">Confirmar contraseña</label>' +
        '<input type="password" id="reg-clave2" autocomplete="new-password" aria-describedby="error-reg-clave2">' +
        '<span class="error" id="error-reg-clave2"></span></div>' +
      '<div class="campo"><label class="check" for="reg-privacidad">' +
        '<input type="checkbox" id="reg-privacidad" aria-describedby="error-reg-privacidad"> Acepto la política de privacidad</label>' +
        '<span class="error" id="error-reg-privacidad"></span></div>' +
      '<button type="submit" class="btn btn-verde">Crear cuenta</button>' +
      '<p class="login-alterna">¿Ya tienes cuenta? <button type="button" class="btn-enlace" data-vista="login">Inicia sesión</button></p>' +
    '</form></div>';
  document.body.appendChild(dialogo);

  var form = dialogo.querySelector('form');
  var correo = form.querySelector('#login-correo');
  var clave = form.querySelector('#login-clave');
  var formReg = dialogo.querySelector('#vista-registro form');
  var regNombre = formReg.querySelector('#reg-nombre');
  var regCorreo = formReg.querySelector('#reg-correo');
  var regClave = formReg.querySelector('#reg-clave');
  var regClave2 = formReg.querySelector('#reg-clave2');
  var regPriv = formReg.querySelector('#reg-privacidad');

  function pintarBoton() {
    if (nombre) {
      boton.textContent = 'Hola, ' + nombre + ' · Salir';
      boton.setAttribute('aria-label', 'Cerrar sesión de ' + nombre);
    } else {
      boton.textContent = 'Iniciar sesión';
      boton.removeAttribute('aria-label');
    }
  }

  function marcar(input, msg) {
    var campo = input.closest('.campo');
    campo.classList.toggle('con-error', !!msg);
    campo.querySelector('.error').textContent = msg;
    if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
    return !msg;
  }

  function vista(cual, enfocar) {
    var esLogin = cual === 'login';
    dialogo.querySelector('#vista-login').hidden = !esLogin;
    dialogo.querySelector('#vista-registro').hidden = esLogin;
    dialogo.setAttribute('aria-labelledby', esLogin ? 'titulo-login' : 'titulo-registro');
    if (enfocar) (esLogin ? correo : regNombre).focus();
  }

  dialogo.addEventListener('click', function (e) {
    var v = e.target.getAttribute && e.target.getAttribute('data-vista');
    if (v) vista(v, true);
  });

  boton.addEventListener('click', function () {
    if (nombre) {
      nombre = '';
      try { localStorage.removeItem(CLAVE); } catch (e) { /* ignorar */ }
      pintarBoton();
      mostrarAviso('Cerraste sesión.');
      return;
    }
    vista('login');
    dialogo.showModal();
    correo.focus();
  });

  dialogo.querySelector('.login-cerrar').addEventListener('click', function () { dialogo.close(); });
  dialogo.addEventListener('click', function (e) { if (e.target === dialogo) dialogo.close(); }); // clic en el fondo

  dialogo.addEventListener('close', function () {
    form.reset(); formReg.reset();
    [correo, clave, regNombre, regCorreo, regClave, regClave2, regPriv].forEach(function (i) { marcar(i, ''); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var okCorreo = marcar(correo, EMAIL.test(correo.value.trim()) ? '' : 'Escribe un correo válido, por ejemplo nombre@correo.com.');
    var okClave = marcar(clave, clave.value.length >= 6 ? '' : 'La contraseña debe tener al menos 6 caracteres.');
    if (!okCorreo) return correo.focus();
    if (!okClave) return clave.focus();

    nombre = correo.value.trim().split('@')[0]; // solo el nombre visible; nunca correo completo ni contraseña
    try { localStorage.setItem(CLAVE, nombre); } catch (err) { /* sigue en memoria */ }
    form.reset();
    dialogo.close();
    pintarBoton();
    mostrarAviso('¡Hola, ' + nombre + '! Iniciaste sesión.');
  });

  formReg.addEventListener('submit', function (e) {
    e.preventDefault();
    var primero = regNombre.value.trim().split(/\s+/)[0];
    var ok = [
      marcar(regNombre, regNombre.value.trim().length >= 2 ? '' : 'Escribe tu nombre (mínimo 2 caracteres).'),
      marcar(regCorreo, EMAIL.test(regCorreo.value.trim()) ? '' : 'Escribe un correo válido, por ejemplo nombre@correo.com.'),
      marcar(regClave, regClave.value.length >= 6 ? '' : 'La contraseña debe tener al menos 6 caracteres.'),
      marcar(regClave2, regClave2.value === regClave.value ? '' : 'Las contraseñas no coinciden.'),
      marcar(regPriv, regPriv.checked ? '' : 'Debes aceptar la política de privacidad.')
    ];
    var campos = [regNombre, regCorreo, regClave, regClave2, regPriv];
    for (var i = 0; i < ok.length; i++) if (!ok[i]) return campos[i].focus();

    nombre = primero; // solo el primer nombre; nunca correo ni contraseña
    try { localStorage.setItem(CLAVE, nombre); } catch (err) { /* sigue en memoria */ }
    dialogo.close();
    pintarBoton();
    mostrarAviso('¡Cuenta creada! Te damos la bienvenida, ' + nombre + '.');
  });

  pintarBoton();
})();
