/**
 * RoboRental popups: replaces SweetAlert2 and the browser's alert().
 * Loaded on every page from header.ejs; styles are in all-pages.css (.rr-popup*, .rr-toast*).
 *
 *   Popup.alert({ icon, title, text, content, timer }) -> Promise (resolves when closed)
 *     content: optional DOM node shown under the text (e.g. links)
 *   Popup.confirm({ icon, title, text, confirmText, cancelText, danger }) -> Promise<boolean>
 *     className: optional extra class on the dialog for a special look (e.g. 'is-location')
 *   Popup.toast(icon, title)                          -> small note in the corner
 *
 * icon: 'success' | 'error' | 'warning' | 'info' | any Material Symbols name
 */
(function () {
  const ICONS = { success: 'check', error: 'close', warning: 'priority_high', info: 'info' };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function iconSpan(name) {
    const span = el('span', 'material-symbols-outlined', ICONS[name] || name);
    span.setAttribute('aria-hidden', 'true');
    return span;
  }

  function button(label, className) {
    const b = el('button', className, label);
    b.type = 'button';
    return b;
  }

  /** Builds and opens the dialog; resolves with true (confirm) or false (cancel / closed) */
  function open(options) {
    const o = Object.assign({ icon: 'info', title: '', text: '', buttons: 'ok' }, options);

    return new Promise(function (resolve) {
      const dialog = el('dialog', 'rr-popup' + (o.danger ? ' is-danger' : '') + (o.className ? ' ' + o.className : ''));
      dialog.setAttribute('aria-labelledby', 'rr-popup-title');

      const badge = el('span', 'rr-popup-icon is-' + (ICONS[o.icon] ? o.icon : 'info'));
      badge.appendChild(iconSpan(o.icon));
      dialog.appendChild(badge);

      if (o.title) {
        const h = el('h2', 'rr-popup-title', o.title);
        h.id = 'rr-popup-title';
        dialog.appendChild(h);
      }
      if (o.text) dialog.appendChild(el('p', 'rr-popup-text', o.text));
      if (o.content) dialog.appendChild(o.content);

      let result = false;
      const finish = function (value) {
        result = value;
        dialog.classList.add('is-closing');
        setTimeout(function () { dialog.close(); }, 160);
      };

      if (o.buttons !== 'none') {
        const actions = el('div', 'rr-popup-actions');
        if (o.buttons === 'confirm') {
          const cancel = button(o.cancelText || 'Cancel', 'rr-popup-btn rr-popup-btn-ghost');
          cancel.addEventListener('click', function () { finish(false); });
          actions.appendChild(cancel);
        }
        const ok = button(o.confirmText || 'OK', 'rr-popup-btn ' + (o.danger ? 'rr-popup-btn-danger' : 'rr-popup-btn-primary'));
        ok.addEventListener('click', function () { finish(true); });
        actions.appendChild(ok);
        dialog.appendChild(actions);
        setTimeout(function () { (o.buttons === 'confirm' ? actions.firstChild : ok).focus(); }, 0);
      }

      if (o.timer) {
        const bar = el('span', 'rr-popup-timer');
        bar.style.animationDuration = o.timer + 'ms';
        dialog.appendChild(bar);
        setTimeout(function () { if (dialog.open) finish(o.buttons === 'none'); }, o.timer);
      }

      // Click on the backdrop closes it (like Cancel)
      dialog.addEventListener('click', function (e) { if (e.target === dialog) finish(false); });
      // Esc closes it
      dialog.addEventListener('cancel', function (e) { e.preventDefault(); finish(false); });
      dialog.addEventListener('close', function () { dialog.remove(); resolve(result); });

      document.body.appendChild(dialog);
      dialog.showModal();
    });
  }

  let toastStack;
  function toast(icon, title, timer) {
    if (!toastStack) {
      toastStack = el('div', 'rr-toast-stack');
      toastStack.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastStack);
    }
    const t = el('div', 'rr-toast');
    const badge = el('span', 'rr-toast-icon is-' + (ICONS[icon] ? icon : 'info'));
    badge.appendChild(iconSpan(icon));
    t.append(badge, el('span', 'rr-toast-title', title));
    toastStack.appendChild(t);
    setTimeout(function () {
      t.classList.add('is-closing');
      setTimeout(function () { t.remove(); }, 250);
    }, timer || 2000);
  }

  window.Popup = {
    alert: function (o) { return open(Object.assign({}, o, { buttons: o && o.timer && !o.confirmText ? 'none' : 'ok' })); },
    confirm: function (o) { return open(Object.assign({ icon: 'warning' }, o, { buttons: 'confirm' })); },
    toast: toast,
  };
})();
