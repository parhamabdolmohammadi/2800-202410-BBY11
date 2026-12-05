/**
 * Business owner application form: friendly messages in the browser.
 * The server checks the same rules again (ownerSchema in index.js).
 */
(function () {
  const form = document.getElementById('owner-form');
  if (!form) return; // status card shown instead of the form

  const minAge = Number(form.dataset.minAge) || 18;
  const birth = document.getElementById('date');
  const phone = document.getElementById('Phone');

  /** Full years from a yyyy-mm-dd date to today */
  function ageFrom(text) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
    if (!m) return null;
    const now = new Date();
    let age = now.getFullYear() - Number(m[1]);
    const month = Number(m[2]), day = Number(m[3]);
    if (now.getMonth() + 1 < month || (now.getMonth() + 1 === month && now.getDate() < day)) age--;
    return age;
  }

  // Birth date: clear message instead of "Value must be ... or earlier"
  function checkBirth() {
    birth.setCustomValidity('');
    if (!birth.value) return;
    const age = ageFrom(birth.value);
    if (age === null) birth.setCustomValidity('Please enter a valid birth date.');
    else if (age < 0) birth.setCustomValidity('Your birth date cannot be in the future.');
    else if (age < minAge) birth.setCustomValidity('You must be at least ' + minAge + ' years old to become a business owner.');
    else if (age > 120) birth.setCustomValidity('Please check your birth date.');
  }
  birth.addEventListener('input', checkBirth);
  birth.addEventListener('change', checkBirth);
  checkBirth();

  // Phone: only digits can be typed
  phone.addEventListener('input', function () {
    phone.value = phone.value.replace(/\D/g, '').slice(0, 10);
  });

  // Text fields made of spaces only don't count as filled in
  form.addEventListener('submit', function (e) {
    let firstBad = null;
    form.querySelectorAll('input[type="text"], input[type="email"], input[type="tel"], textarea').forEach(function (field) {
      field.setCustomValidity('');
      if (field.required && !field.value.trim()) {
        field.setCustomValidity('Please fill out this field.');
        firstBad = firstBad || field;
      }
    });
    checkBirth();
    if (firstBad || !form.checkValidity()) {
      e.preventDefault();
      form.reportValidity();
    }
  });

  // Typing again clears the "spaces only" message
  form.addEventListener('input', function (e) {
    if (e.target !== birth && e.target.setCustomValidity) e.target.setCustomValidity('');
  });
})();
