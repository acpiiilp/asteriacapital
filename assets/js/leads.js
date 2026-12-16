/* Formularios de contacto de asteriacapital.org.
   Envía al Apps Script de la hoja LEADS CALCULADORA (pestaña CONTACTOS), que avisa por correo a salo@asteriacapital.org.
   Uso: <form data-lead="obra|contacto|..."> con campos nombre, telefono, correo/email, tipo_de_obra, mensaje/message. */
(function () {
  var URL = 'https://script.google.com/macros/s/AKfycbzx9ywA4EvKpChIrYxd57adlU9iWACAAVUWFWWSbk09BrAzv-HB9VEzkhi8BSIVjlw-/exec';
  var CONVERSION = 'AW-16906201019/pnw0CIPK_LcdELvPwP0-';

  function status(f) {
    var m = f.querySelector('.lead-msg');
    if (!m) {
      m = document.createElement('p');
      m.className = 'lead-msg';
      m.setAttribute('role', 'status');
      m.setAttribute('aria-live', 'polite');
      m.style.cssText = 'margin:12px 0 0;font-size:14px;line-height:1.4';
      var btn = f.querySelector('[type=submit]');
      if (btn && btn.parentNode === f) btn.insertAdjacentElement('afterend', m); else f.appendChild(m);
    }
    return m;
  }

  function wire(f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (f.dataset.busy) return;
      var hp = f.querySelector('[name=_honey]');
      if (hp && hp.value) return;

      var d = {};
      new FormData(f).forEach(function (v, k) { if (k.charAt(0) !== '_') d[k] = String(v).trim(); });
      if (d.email && !d.correo) { d.correo = d.email; delete d.email; }
      if (d.message && !d.mensaje) { d.mensaje = d.message; delete d.message; }
      d.form = f.getAttribute('data-lead') || 'contacto';
      d.pagina = location.href.split('#')[0].split('?')[0];

      var btn = f.querySelector('[type=submit]');
      var msg = status(f);
      f.dataset.busy = '1';
      if (btn) btn.disabled = true;
      msg.textContent = 'Enviando…';

      var finished = false;
      function fail() {
        if (finished) return; finished = true;
        delete f.dataset.busy; if (btn) btn.disabled = false;
        msg.innerHTML = 'No se pudo enviar. Escríbenos a <a href="mailto:salo@asteriacapital.org" style="text-decoration:underline">salo@asteriacapital.org</a>.';
      }
      function success() {
        if (finished) return; finished = true;
        msg.textContent = 'Listo, recibimos tus datos. Te contactamos pronto.';
        var left = false;
        function go() { if (left) return; left = true; location.href = '/gracias.htm'; }
        try { gtag('event', 'generate_lead', { form: d.form, pagina: location.pathname, tipo_de_obra: d.tipo_de_obra || '' }); } catch (_) {}
        if (d.form === 'obra') {
          try { gtag('event', 'conversion', { send_to: CONVERSION, event_callback: go }); } catch (_) {}
        }
        setTimeout(go, 1200);
      }

      var timer = setTimeout(fail, 25000);
      fetch(URL, { method: 'POST', body: JSON.stringify(d) })
        .then(function (r) { return r.json(); })
        .then(function (j) { clearTimeout(timer); if (j && j.result === 'success') success(); else fail(); })
        .catch(function () { clearTimeout(timer); fail(); });
    });
  }

  function init() { Array.prototype.forEach.call(document.querySelectorAll('form[data-lead]'), wire); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
