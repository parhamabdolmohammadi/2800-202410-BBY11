
  let map;
  let user_lat;
  let User_lng;
  let User_Position;
  var closest = 100;
  var closestID;

  



  getLocation();

  function getLocation() {
    // location.js: shows our location popup on Home; on Log in / Sign up it never asks
    RoboLocation.getPosition({ ask: window.location.pathname === '/main' }).then(function (position) {
      if (position) showPosition(position);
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
      let id = "id-placeholder11" + station._id;
    
      if (d < closest && station.robots_in_stock > 0) {
        closest = d;
        closestID = station._id;
    }
    
    closest.toFixed(2) + " km";
    });

    // Saved with the time it was found; main.js uses it when "Order Service" is clicked
    if (closestID) {
      localStorage.setItem("ClosestStationID", closestID);
      localStorage.setItem("ClosestStationDistance", Math.floor(closest * 100) / 100);
      localStorage.setItem("ClosestStationAt", Date.now());
    } else {
      // No station with robots within 100 km
      localStorage.removeItem("ClosestStationID");
      localStorage.removeItem("ClosestStationDistance");
      localStorage.removeItem("ClosestStationAt");
    }
    
  }

function toRad(degrees) {
    return degrees * (Math.PI / 180);
}


function distance(lat, lng) {
    let R = 6371; // Radius of the earth in km
    let dLat = toRad(user_lat - lat);  // Javascript functions in radians
    let dLon = toRad(User_lng - lng);
    let a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(user_lat)) * Math.cos(toRad(lat)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    let c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    let d = R * c; // Distance in km
    return d;
}

