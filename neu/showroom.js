/* ============================================================================
   showroom.js — Ausstellungs-Overlay
   ----------------------------------------------------------------------------
   Öffnet die Ausstellungs-Info in einem nativen <dialog>. Der Inhalt liegt
   inline im HTML (kein Fetch nötig). Ausgelöst über [data-showroom]-Links
   im Footer, im Kontakt-Teaser und ggf. in der Mobile-Leiste.

   Verhalten:
   - Klick auf [data-showroom] öffnet das Overlay (verhindert Standard-Link).
   - Ohne JavaScript oder bei Fehlern läuft der Link normal (#ausstellung).
   - Schließen per Button, Escape, Backdrop-Klick; Fokus zurück zum Auslöser.
   ========================================================================== */
(function () {
  'use strict';

  var dialog = document.querySelector('.showroom-dialog');
  if (!dialog) return;

  var title = dialog.querySelector('.showroom-dialog-title');
  var body = dialog.querySelector('.showroom-dialog-body');
  var pageLink = dialog.querySelector('.showroom-dialog-page');
  var closeButton = dialog.querySelector('.showroom-dialog-close');
  var lastTrigger = null;

  function show() {
    body.scrollTop = 0;
    title.textContent = 'Ausstellung';
    pageLink.href = '#ausstellung'; // Fallback-Anker
    if (!dialog.open) dialog.showModal();
  }

  function openShowroom(trigger) {
    lastTrigger = trigger;
    show();
  }

  document.addEventListener('click', function (event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    var link = event.target.closest('a[data-showroom]');
    if (!link) return;
    event.preventDefault();
    openShowroom(link);
  });

  closeButton.addEventListener('click', function () {
    dialog.close();
  });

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