


/**
   
   * I Learned this dynamically card generating algorithm in comp 1800 but I claim it as my work because it's right now my knowledge as well.
   *  
   * @author Parham Abdolmohammadi, BCIT
   */



fillCard(station);
function fillCard(stat) {
   document.getElementById('card-address').innerHTML = stat.address;
   document.getElementById('station-name').innerHTML = stat.station_name;
   document.getElementById('card-availability').innerHTML = stat.robots_in_stock;
   document.getElementById('card-phone').innerHTML = stat.contact_number;
   document.getElementById('station-distance').innerHTML = Math.floor(distance1 * 100) / 100 + " km" ;

   localStorage.setItem('StationID', stat._id);
  
let serviceName = localStorage.getItem('ServiceName');
   document.getElementById('Selected-service').innerHTML =serviceName;
   let price = localStorage.getItem('ServicePrice');   
   document.getElementById('price').innerHTML ='$'+price;




}
// Order button: enabled while robots are in stock (markup matches station.ejs / stations.css)
if(station.robots_in_stock > 1) {
   document.getElementById('checkoutButton').innerHTML = `<a class="station-card-select station-detail-btn" href="/checkout">
            Order now<span class="material-symbols-outlined" aria-hidden="true">arrow_forward</span></a>`;
} else {
   document.getElementById('checkoutButton').innerHTML = `<span class="station-card-select station-detail-btn is-disabled" aria-disabled="true">
            <span class="material-symbols-outlined" aria-hidden="true">block</span>Out of stock</span>`;
   document.getElementById('card-availability').innerHTML = "Out of Stock";
   document.getElementById('card-availability').classList.add('is-warning');
}

// Add button (business owners): disabled when the station is full
if(station.robots_total_stock == 20) {
   document.getElementById('addButton').innerHTML = `<span class="station-card-action station-detail-btn is-disabled" aria-disabled="true">
            <span class="material-symbols-outlined" aria-hidden="true">inventory</span>Station full</span>`;
   document.getElementById('card-availability').classList.add('is-warning');
}
