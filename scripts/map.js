// Initialize and add the map
/**
   * Performs the merge sort. 
   * I found this code on google Cloud Console.
   *
   * @author  "Google Cloud console"
   * @see "https://console.cloud.google.com/google/maps-apis/overview;onboard=true?project=bby11-423421"
   */



let map;
user_lat;
 User_lng;
let User_Position;
var closest = 100;
var closestID;

console.log("closetId " + closestID);

getLocation();

function getLocation() {
  // Shared with stations.js: one location popup for the page (location.js)
  RoboLocation.getPosition().then(function (position) {
    if (position) {
      showPosition(position);
    } else {
      initMap(); // map without the "You" pin or the closest station
    }
  });
}

async function showPosition(position) {
  user_lat = position.coords.latitude;
  User_lng = position.coords.longitude;
  User_Position = {
    lat: user_lat,
    lng: User_lng,
  };

  station.forEach(station => {
    let d = distance(station.lat, station.lng);
    
   
    if (d < closest && station.robots_in_stock > 0) {
      closest = d;
      closestID = station._id;
    }
    
    closest.toFixed(2) + " km";
  });

  await initMap();
}

async function initMap() {
  // The location of Uluru
  const position = { lat: 49.24948493217268, lng: -123.00357710131459 };
  // Request needed libraries.
  //@ts-ignore
  const { Map } = await google.maps.importLibrary("maps");
  const { AdvancedMarkerElement, PinElement } =
    await google.maps.importLibrary("marker");

  // The map, centered at Uluru
  map = new Map(document.getElementById("map"), {
    zoom: 12,
    center: position,
    mapId: "DEMO_MAP_ID",
  });

  // One popup for the whole map: opening another pin moves it there
  const infoWindow = new google.maps.InfoWindow({ maxWidth: 280 });

  station.forEach(station => {
    let coords = { lat: station.lat, lng: station.lng };

    addMarker(station._id, {
      coords: coords,
      station: station,
    });
  });

  /** Small element helper (textContent, so station data can't inject HTML) */
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function icon(name) {
    const span = el("span", "material-symbols-outlined", name);
    span.setAttribute("aria-hidden", "true");
    return span;
  }

  /** Popup content when a pin is clicked: name in the header, details + Select below (styles in stations.css) */
  function popupContent(st) {
    const header = el("div", "map-popup-header");
    const badge = el("span", "map-popup-badge");
    badge.appendChild(icon("smart_toy"));
    header.append(badge, el("span", "map-popup-name", st.station_name));

    const body = el("div", "map-popup");
    const address = el("p", "map-popup-row");
    address.append(icon("location_on"), el("span", "", st.address));
    body.appendChild(address);

    const chips = el("div", "map-popup-chips");
    const stock = el("span", "map-popup-chip" + (st.robots_in_stock > 0 ? "" : " is-empty"));
    stock.append(icon("smart_toy"), document.createTextNode(
      st.robots_in_stock > 0 ? st.robots_in_stock + " available" : "Out of stock"));
    chips.appendChild(stock);
    if (typeof st.distance === "number") {
      const dist = el("span", "map-popup-chip");
      dist.append(icon("near_me"), document.createTextNode(st.distance.toFixed(1) + " km"));
      chips.appendChild(dist);
    }
    body.appendChild(chips);

    const select = el("button", "map-popup-select");
    select.type = "button";
    select.append(document.createTextNode("Select station"), icon("arrow_forward"));
    // Same as the Select button on the station card (stations.js)
    select.addEventListener("click", function () {
      if (typeof transfer === "function") transfer(st._id);
    });
    body.appendChild(select);

    return { header, body };
  }

  function addMarker(station_ID, props) {
    // Pin shape + colors are in stations.css (.station-pin): normal, hover, closest (green), selected (clicked)
    const icon = document.createElement("div");
    // Up-and-down float (stations.css .station-pin); random start so pins don't all move together
    icon.classList.add("station-pin");
    // Clicked pin keeps the "selected" color until another pin is clicked
    icon.addEventListener("click", function () {
      document.querySelectorAll(".station-pin.is-selected").forEach(function (pin) {
        pin.classList.remove("is-selected");
      });
      icon.classList.add("is-selected");
    });
    if (station_ID == closestID) icon.classList.add("is-closest");
    icon.style.animationDelay = (-Math.random() * 2.4).toFixed(2) + "s";

    icon.innerHTML = `
      <a href="#" onclick="scrollToSection('id-button${station_ID}', '${station_ID}'); return false;">
        <span class="material-symbols-outlined station-pin-icon" aria-hidden="true">smart_toy</span>
      </a>
    `;

    const marker = new AdvancedMarkerElement({
      map: map,
      position: props.coords,
      content: icon,
    });

    if (props.iconImage) {
      marker.setIcon(props.iconImage);
    }

    if (props.station) {
      marker.addListener("click", function () {
        const content = popupContent(props.station);
        infoWindow.setOptions({ headerContent: content.header, content: content.body });
        infoWindow.open({ map: map, anchor: marker });
      });
    }
  }

  if (!User_Position) return; // location is off

  const pinUser = new PinElement({
    background: "#d8dbde",
  });

  // The marker, positioned at Uluru
  marker = new AdvancedMarkerElement({
    map: map,
    position: User_Position,
    title: "You",
    gmpClickable: true,
    content: pinUser.element,
  });
}

function toRad(degrees) {
  return degrees * (Math.PI / 180);
}

/**
   * Performs the Distance Calculation. 
   * I found this code on https://stackoverflow.com/questions/24315538/finding-the-nearest-location-from-a-list-of-coordinates.
   *
   * @author contribute@geeksforgeeks.org 
   * @see https://www.geeksforgeeks.org/merge-sort/
   */


function distance(latstation
  , lngstation) {
  let R = 6371; // Radius of the earth in km
  let dLat = toRad(user_lat - latstation

  );  // Javascript functions in radians
  let dLon = toRad(User_lng - lngstation);
  let a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(user_lat)) * Math.cos(toRad(latstation

      )) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
  let c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  let d = R * c; // Distance in km
  return d;
}


/**
 * Clickable scrolling.
 * Generated by ChatGPT 3.5
 *
 * @author https://chat.openai.com/
 */
function scrollToSection(sectionId, station_ID) {
  const container = document.getElementById("stations-placeholder");
  const section = document.getElementById("card-style" + station_ID);
  
  // Calculate the scroll position to center the section
  const containerHeight = container.offsetHeight;
  const sectionHeight = section.offsetHeight;
  // The list is position: relative (stations.css), so offsetTop is measured inside it
  const scrollPosition = section.offsetTop - (containerHeight - sectionHeight) / 2;

  // Scroll to the target section
  container.scroll({
    top: scrollPosition,
    behavior: "smooth",
  });

  // Highlight the section temporarily
  section.classList.add('highlight');

  // Remove the highlight class after 2 seconds
  setTimeout(() => {
    section.classList.remove('highlight');
  }, 2000);
}



