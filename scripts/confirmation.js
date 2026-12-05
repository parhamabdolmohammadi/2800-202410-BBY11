// Order confirmation: the details are filled in by the server (/confirmation).
// This only handles the "copy tracking number" button.
document.addEventListener('DOMContentLoaded', () => {
  const copyBtn = document.getElementById('copy-tracking');
  if (!copyBtn || !navigator.clipboard) return;
  copyBtn.addEventListener('click', () => {
    const text = document.getElementById('tracking-number').textContent.trim();
    navigator.clipboard.writeText(text).then(() => {
      copyBtn.querySelector('.material-symbols-outlined').textContent = 'check';
      setTimeout(() => {
        copyBtn.querySelector('.material-symbols-outlined').textContent = 'content_copy';
      }, 1500);
    });
  });
});
