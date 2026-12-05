/**
 * Checkout page: shows the order summary and fills the hidden form fields.
 * The service and station were picked earlier and saved in localStorage
 * (Home page / station page). The server looks up the real price itself,
 * so this summary is only for display.
 */
const serviceId = localStorage.getItem('ServiceID') || '';
const serviceName = localStorage.getItem('ServiceName') || '';
const servicePrice = Number(localStorage.getItem('ServicePrice'));
const stationId = document.getElementById('stationID').value || localStorage.getItem('StationID') || '';

document.getElementById('serviceID').value = serviceId;
document.getElementById('stationID').value = stationId;

// Same math as the server (orderTotal in index.js): each tax rounded to cents, at least $0.01
const money = (n) => '$' + n.toFixed(2);
const tax = (rate) => Math.max(0.01, Math.round(servicePrice * rate * 100) / 100);

if (serviceName && !isNaN(servicePrice)) {
  const pst = tax(0.07);
  const gst = tax(0.05);
  document.getElementById('Selected-service').textContent = serviceName.length > 18 ? serviceName.substring(0, 15) + '...' : serviceName;
  document.getElementById('Selected-price').textContent = money(servicePrice);
  document.getElementById('pst').textContent = money(pst);
  document.getElementById('gst').textContent = money(gst);
  document.getElementById('total').textContent = money(Math.round((servicePrice + pst + gst) * 100) / 100);
} else {
  document.getElementById('Selected-service').textContent = 'No service selected';
}

// Keep the station when switching between PayPal and Credit card
document.querySelectorAll('.dynamic-link').forEach(link => {
  const url = new URL(link.href);
  url.searchParams.set('stationId', stationId);
  link.href = url.toString();
});
