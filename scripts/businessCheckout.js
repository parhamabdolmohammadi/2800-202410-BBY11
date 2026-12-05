/**
 * Provide robots page: fills in the station details and runs the quantity stepper.
 * A station holds at most 20 robots in total.
 */
const MAX_PER_STATION = 20;

function setText(id, text) {
   const node = document.getElementById(id);
   if (node) node.textContent = text;
}

setText('station-name', station.station_name);
setText('card-address', station.address);
setText('station-distance', (isNaN(parseFloat(distance1)) ? 'Unknown' : Math.floor(distance1 * 100) / 100 + ' km'));
localStorage.setItem('StationID', station._id);

const quantity = document.getElementById('number');
if (quantity) {
   // Only on the business owner form
   document.getElementById('station').value = station._id;

   const free = Math.max(0, MAX_PER_STATION - (station.robots_total_stock || 0));
   setText('maxlable', free === 0 ? 'Station full' : free + ' of ' + MAX_PER_STATION);
   quantity.max = free;

   const submit = document.getElementById('biz-submit');
   if (free === 0) {
      quantity.value = 0;
      quantity.disabled = true;
      submit.disabled = true;
      document.getElementById('maxlable').classList.add('is-warning');
   }

   // - / + buttons, kept between 1 and the free spots
   document.querySelectorAll('.biz-step').forEach(btn => {
      btn.disabled = free === 0;
      btn.addEventListener('click', () => {
         const next = (parseInt(quantity.value, 10) || 0) + Number(btn.dataset.step);
         quantity.value = Math.min(free, Math.max(1, next));
      });
   });
}
