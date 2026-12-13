/* ============================================================================
   legal.js — Rechtstexte-Overlay
   ----------------------------------------------------------------------------
   Öffnet „Impressum" und „Datenschutz" in einem nativen <dialog>. Der Inhalt
   wird per fetch aus impressum.html bzw. datenschutz.html im selben Ordner
   geladen — diese Seiten bleiben die einzige Textquelle (keine Duplikate).

   Verhalten:
   - Links mit [data-legal] öffnen das Overlay (Footer „Rechtliches" sowie
     Querverweise innerhalb der Rechtstexte).
   - Ohne JavaScript oder bei Ladefehlern (z. B. Öffnen per file://) läuft der
     Link ganz normal und ruft die vollständige Seite auf.
   - Schließen per Schließen-Button, Escape-Taste oder Klick auf den dunklen
     Hintergrund; der Fokus kehrt zum auslösenden Link zurück.
   ========================================================================== */
(function () {
  'use strict';

  var dialog = document.querySelector('.legal-dialog');
  if (!dialog) return;

  var title = dialog.querySelector('.legal-dialog-title');
  var body = dialog.querySelector('.legal-dialog-body');
  var pageLink = dialog.querySelector('.legal-dialog-page');
  var closeButton = dialog.querySelector('.legal-dialog-close');
  var lastTrigger = null;
  var cache = {};

  function show(html, headingText, url) {
    body.innerHTML = html;
    body.scrollTop = 0;
    title.textContent = headingText;
    pageLink.href = url;
    if (!dialog.open) dialog.showModal();
  }

  function openLegal(url, label, trigger) {
    /* Querverweise innerhalb des Overlays übernehmen den Fokus nicht zurück. */
    if (!dialog.contains(trigger)) lastTrigger = trigger;
    if (cache[url]) {
      show(cache[url], label, url);
      return;
    }
    fetch(url)
      .then(function (response) {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.text();
      })
      .then(function (html) {
        var source = new DOMParser().parseFromString(html, 'text/html');
        var content = source.querySelector('.legal-content');
        if (!content) throw new Error('Kein Rechtstext gefunden');
        var heading = content.querySelector('h1');
        var clone = content.cloneNode(true);
        var cloneHeading = clone.querySelector('h1');
        if (cloneHeading) cloneHeading.remove();
        if (!clone.innerHTML.trim()) throw new Error('Leerer Rechtstext');
        cache[url] = clone.innerHTML;
        show(cache[url], heading ? heading.textContent : label, url);
      })
      .catch(function () {
        /* Fallback: vollständige Seite aufrufen, statt defektes Overlay. */
        window.location.href = url;
      });
  }

  document.addEventListener('click', function (event) {
    /* Modifikator- und Mittelklick erlauben weiterhin das Öffnen in Tabs. */
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    var link = event.target.closest('a[data-legal]');
    if (!link) return;
    event.preventDefault();
    openLegal(link.getAttribute('href'), link.getAttribute('data-legal') || 'Rechtliches', link);
  });

  closeButton.addEventListener('click', function () {
    dialog.close();
  });

  /* Klick auf den Hintergrund (Backdrop) schließt ebenfalls. */
  dialog.addEventListener('click', function (event) {
    var area = dialog.getBoundingClientRect();
    if (event.clientX < area.left || event.clientX > area.right || event.clientY < area.top || event.clientY > area.bottom) {
      dialog.close();
    }
  });

  dialog.addEventListener('close', function () {
    if (lastTrigger) {
      lastTrigger.focus();
      lastTrigger = null;
    }
  });
})();