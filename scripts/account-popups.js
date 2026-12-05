/**
 * Edit profile / Edit password popups (opened from the gear menu in the navbar).
 * They replace the old /edit-profile and /edit-password pages.
 *
 * Server routes (index.js), all reply with JSON { message }:
 *   GET  /profile         -> { username, email } to fill in the profile form
 *   POST /updateProfile   { username, email }
 *   POST /updatePassword  { currentPassword, newPassword, confirmNewPassword }
 *
 * Styles: .rr-popup* and .rr-field* in all-pages.css
 */
(function () {
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function iconSpan(name) {
    const span = el('span', 'material-symbols-outlined', name);
    span.setAttribute('aria-hidden', 'true');
    return span;
  }

  /** One labelled input with an icon; password fields get a show/hide eye */
  function field(f) {
    const label = el('label', 'rr-field');
    label.appendChild(el('span', 'rr-field-label', f.label));

    const box = el('span', 'rr-field-box');
    box.appendChild(iconSpan(f.icon));
    const input = el('input');
    input.name = f.name;
    input.type = f.type || 'text';
    input.required = true;
    if (f.autocomplete) input.autocomplete = f.autocomplete;
    if (f.maxLength) input.maxLength = f.maxLength;
    box.appendChild(input);

    if (f.type === 'password') {
      const eye = el('button', 'rr-field-eye');
      eye.type = 'button';
      eye.setAttribute('aria-label', 'Show password');
      eye.appendChild(iconSpan('visibility'));
      eye.addEventListener('click', function () {
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        eye.firstChild.textContent = show ? 'visibility_off' : 'visibility';
        eye.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      });
      box.appendChild(eye);
    }
    label.appendChild(box);
    if (f.hint) label.appendChild(el('span', 'rr-field-hint', f.hint));
    return label;
  }

  /**
   * Opens a form popup. onSubmit(values) must return { ok, message }.
   * Returns the dialog so callers can fill in values.
   */
  function formPopup(o) {
    const dialog = el('dialog', 'rr-popup rr-popup-form');
    dialog.setAttribute('aria-labelledby', 'rr-form-title');

    const close = el('button', 'rr-popup-close');
    close.type = 'button';
    close.setAttribute('aria-label', 'Close');
    close.appendChild(iconSpan('close'));
    dialog.appendChild(close);

    const badge = el('span', 'rr-popup-icon');
    badge.appendChild(iconSpan(o.icon));
    dialog.appendChild(badge);

    const title = el('h2', 'rr-popup-title', o.title);
    title.id = 'rr-form-title';
    dialog.appendChild(title);
    if (o.text) dialog.appendChild(el('p', 'rr-popup-text', o.text));

    const form = el('form', 'rr-form');
    form.noValidate = true;
    o.fields.forEach(function (f) { form.appendChild(field(f)); });

    const error = el('p', 'rr-form-error');
    error.setAttribute('role', 'alert');
    error.hidden = true;
    form.appendChild(error);

    const actions = el('div', 'rr-popup-actions');
    const cancel = el('button', 'rr-popup-btn rr-popup-btn-ghost', 'Cancel');
    cancel.type = 'button';
    const save = el('button', 'rr-popup-btn rr-popup-btn-primary', o.saveText || 'Save changes');
    save.type = 'submit';
    actions.append(cancel, save);
    form.appendChild(actions);
    dialog.appendChild(form);

    const finish = function () {
      dialog.classList.add('is-closing');
      setTimeout(function () { dialog.close(); }, 160);
    };
    close.addEventListener('click', finish);
    cancel.addEventListener('click', finish);
    dialog.addEventListener('click', function (e) { if (e.target === dialog) finish(); });
    dialog.addEventListener('cancel', function (e) { e.preventDefault(); finish(); });
    dialog.addEventListener('close', function () { dialog.remove(); });

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      error.hidden = true;
      const values = Object.fromEntries(new FormData(form));
      const empty = o.fields.find(function (f) { return !String(values[f.name] || '').trim(); });
      if (empty) {
        error.textContent = 'Please fill in "' + empty.label + '".';
        error.hidden = false;
        form.elements[empty.name].focus();
        return;
      }

      save.disabled = true;
      save.classList.add('is-loading');
      const result = await o.onSubmit(values);
      save.disabled = false;
      save.classList.remove('is-loading');

      if (result.ok) {
        finish();
        if (o.onSuccess) o.onSuccess(result);
      } else {
        error.textContent = result.message;
        error.hidden = false;
        dialog.classList.remove('is-shaking');
        void dialog.offsetWidth; // restart the shake animation
        dialog.classList.add('is-shaking');
      }
    });

    document.body.appendChild(dialog);
    dialog.showModal();
    form.elements[0].focus();
    return { dialog: dialog, form: form };
  }

  async function postJson(url, body) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.redirected) return { ok: false, message: 'Your session has expired. Please log in again.' };
      const data = await res.json().catch(function () { return {}; });
      return { ok: res.ok, message: data.message || 'Something went wrong, please try again.', data: data };
    } catch (err) {
      return { ok: false, message: 'Network error, please try again.' };
    }
  }

  function openEditProfile() {
    const popup = formPopup({
      icon: 'person',
      title: 'Edit profile',
      text: 'Update your username and email address.',
      fields: [
        { name: 'username', label: 'Username', icon: 'badge', autocomplete: 'username', maxLength: 40,
          hint: '5–40 letters, numbers or spaces' },
        { name: 'email', label: 'Email address', icon: 'mail', type: 'email', autocomplete: 'email', maxLength: 40 },
      ],
      onSubmit: function (values) { return postJson('/updateProfile', values); },
      onSuccess: function () {
        Popup.toast('success', 'Profile updated');
        // Reload so the new username shows in the menu and greetings
        setTimeout(function () { location.reload(); }, 900);
      },
    });

    // Fill in the current values
    fetch('/profile').then(function (r) { return r.json(); }).then(function (data) {
      popup.form.elements.username.value = data.username || '';
      popup.form.elements.email.value = data.email || '';
    }).catch(function () { /* leave empty */ });
  }

  function openEditPassword() {
    formPopup({
      icon: 'lock',
      title: 'Change password',
      text: 'Enter your current password, then choose a new one.',
      saveText: 'Update password',
      fields: [
        { name: 'currentPassword', label: 'Current password', icon: 'key', type: 'password', autocomplete: 'current-password' },
        { name: 'newPassword', label: 'New password', icon: 'lock', type: 'password', autocomplete: 'new-password', maxLength: 20,
          hint: '5–20 characters with an uppercase letter, a lowercase letter, a number and one of @$!%*?&' },
        { name: 'confirmNewPassword', label: 'Confirm new password', icon: 'lock_reset', type: 'password', autocomplete: 'new-password', maxLength: 20 },
      ],
      onSubmit: function (values) {
        if (values.newPassword !== values.confirmNewPassword) {
          return Promise.resolve({ ok: false, message: 'The new passwords do not match.' });
        }
        return postJson('/updatePassword', values);
      },
      onSuccess: function () {
        Popup.alert({ icon: 'success', title: 'Password updated', text: 'Use your new password next time you log in.', timer: 1600 });
      },
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    const profile = document.getElementById('editProfileMenu');
    const password = document.getElementById('editPasswordMenu');
    if (profile) profile.addEventListener('click', function (e) { e.preventDefault(); openEditProfile(); });
    if (password) password.addEventListener('click', function (e) { e.preventDefault(); openEditPassword(); });
  });
})();
