/**
 * RoboRental location helper: one place that asks for the user's location.
 * Loaded on every page from header.ejs (after popup.js).
 *
 * Before the browser's own permission prompt, our own popup explains why we
 * need it; the browser is only asked if the user clicks "Allow location".
 * Several scripts on a page can call it: they all share one request (one popup).
 *
 *   RoboLocation.get(options)         -> Promise<{ position, reason }>
 *   RoboLocation.getPosition(options) -> Promise<position | null>
 *     options.ask   = false  never show the popup (use location only if already allowed)
 *     options.force = true   ask again even if the user chose "Not now" earlier
 *   reason: 'ok' | 'denied' (blocked in the browser) | 'dismissed' | 'unavailable' | 'unsupported' | 'not-asked'
 *
 * After each request a "rr-location" event is sent on window with { position, reason }.
 */
(function () {
  const NOT_NOW_KEY = 'rr-location-not-now'; // "Not now" lasts until the browser tab session ends
  let pending = null;

  function permissionState() {
    if (!navigator.permissions || !navigator.permissions.query) return Promise.resolve('prompt');
    return navigator.permissions.query({ name: 'geolocation' })
      .then(function (status) { return status.state; })
      .catch(function () { return 'prompt'; });
  }

  function readPosition() {
    return new Promise(function (resolve) {
      navigator.geolocation.getCurrentPosition(
        function (position) { resolve({ position: position, reason: 'ok' }); },
        function (error) {
          if (error.code !== 1) return resolve({ position: null, reason: 'unavailable' });
          // Code 1 = refused: blocked for good, or the browser prompt was just closed
          permissionState().then(function (state) {
            resolve({ position: null, reason: state === 'denied' ? 'denied' : 'dismissed' });
          });
        },
        { timeout: 15000, maximumAge: 5 * 60 * 1000 }
      );
    });
  }

  /** Our own location popup (styles: .rr-popup.is-location in all-pages.css) */
  function explain() {
    const list = document.createElement('ul');
    list.className = 'rr-location-perks';
    [
      ['near_me', 'Find the closest station with robots in stock'],
      ['straighten', 'See how far each station is from you'],
      ['map', 'Show where you are on the map'],
    ].forEach(function (item) {
      const li = document.createElement('li');
      const icon = document.createElement('span');
      icon.className = 'material-symbols-outlined';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = item[0];
      li.append(icon, document.createTextNode(item[1]));
      list.appendChild(li);
    });
    const note = document.createElement('p');
    note.className = 'rr-location-note';
    note.textContent = 'Your location stays in your browser. We never save it.';
    const content = document.createElement('div');
    content.append(list, note);

    return Popup.confirm({
      icon: 'my_location',
      className: 'is-location',
      title: 'Find robots near you',
      text: 'Allow location so RoboRental can:',
      content: content,
      confirmText: 'Allow location',
      cancelText: 'Not now',
    });
  }

  async function request(options) {
    const o = options || {};
    if (!navigator.geolocation) return { position: null, reason: 'unsupported' };

    const state = await permissionState();
    if (state === 'granted') return readPosition();
    if (state === 'denied') return { position: null, reason: 'denied' };

    // Not decided yet: our popup first
    if (o.ask === false) return { position: null, reason: 'not-asked' };
    if (!o.force && sessionStorage.getItem(NOT_NOW_KEY)) return { position: null, reason: 'dismissed' };
    const allow = window.Popup ? await explain() : true;
    if (!allow) {
      sessionStorage.setItem(NOT_NOW_KEY, '1');
      return { position: null, reason: 'dismissed' };
    }
    sessionStorage.removeItem(NOT_NOW_KEY);
    return readPosition();
  }

  function get(options) {
    if (!pending || (options && options.force)) {
      pending = request(options).then(function (result) {
        window.dispatchEvent(new CustomEvent('rr-location', { detail: result }));
        return result;
      });
    }
    return pending;
  }

  window.RoboLocation = {
    get: get,
    getPosition: function (options) { return get(options).then(function (r) { return r.position; }); },
  };
})();
