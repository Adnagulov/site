/* Cookie consent for all pages except the home page (it has its own banner).
   Metrika is loaded by the page scripts only when localStorage.cc_ym === '1'. */
(function () {
  'use strict';
  var KEY = 'cc_ym';

  function get() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function set(v) {
    try { localStorage.setItem(KEY, v); } catch (e) {}
  }

  function showBanner() {
    if (document.getElementById('adn-cookie')) return;
    var box = document.createElement('div');
    box.id = 'adn-cookie';
    box.className = 'adn-cookie';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Настройки cookie');
    box.innerHTML =
      '<p>Сайт использует cookie и «Яндекс Метрику», чтобы считать посещения. Метрика включится только с вашего согласия. Подробнее — в <a href="/#privacy">политике</a>.</p>' +
      '<div class="adn-cookie-actions">' +
        '<button type="button" class="primary" data-cookie="1">Принять</button>' +
        '<button type="button" data-cookie="0">Отказаться</button>' +
      '</div>';
    document.body.appendChild(box);
    box.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('button[data-cookie]');
      if (!b) return;
      set(b.getAttribute('data-cookie'));
      window.location.reload();
    });
  }

  var v = get();
  if (v === null) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', showBanner);
    } else {
      showBanner();
    }
  }

  // «Настройки cookie» in the footer: clear consent, return to the banner.
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('[data-cookie-settings]');
    if (!a) return;
    e.preventDefault();
    try { localStorage.removeItem(KEY); } catch (err) {}
    window.location.reload();
  });
})();
