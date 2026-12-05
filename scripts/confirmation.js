document.addEventListener('DOMContentLoaded', () => {
    const url = new URL(window.location.href);
    if (url.searchParams.has('total') && url.searchParams.has('service')) {
      const total = url.searchParams.get('total');
      const service = url.searchParams.get('service');
      // textContent (not innerHTML): these values come from the URL
      document.getElementById('service').textContent = service;
      document.getElementById('price').textContent = "$" + total;

      // Copy tracking number button
      const copyBtn = document.getElementById('copy-tracking');
      if (copyBtn && navigator.clipboard) {
        copyBtn.addEventListener('click', () => {
          const text = document.getElementById('tracking-number').textContent.trim();
          navigator.clipboard.writeText(text).then(() => {
            copyBtn.querySelector('.material-symbols-outlined').textContent = 'check';
            setTimeout(() => {
              copyBtn.querySelector('.material-symbols-outlined').textContent = 'content_copy';
            }, 1500);
          });
        });
      }
    } else {
      let service = localStorage.getItem('ServiceName');
      let price = localStorage.getItem('ServicePrice');
  
      if (!price) {
        return;
      }
  
      let total = price * 1.12;
      total = parseFloat(total.toFixed(2));
  
      url.searchParams.append("total", total);
      url.searchParams.append("service", service);
      url.pathname = '/confirmation';
      window.location.href = url.href;
    }
  });
  
