
export const KARNATAKA_SERVICE_AREAS = {
  Bengaluru: [
    "Whitefield",
    "Electronic City",
    "Marathahalli",
    "Indiranagar",
    "Jayanagar",
    "Hebbal",
    "Yelahanka",
    "Rajajinagar",
  ],

  Mysuru: [
    "Vijayanagar",
    "Kuvempunagar",
    "Jayalakshmipuram",
    "Saraswathipuram",
    "Nazarbad",
    "Hebbal",
  ],

  Mangaluru: [
    "Kadri",
    "Bejai",
    "Kankanady",
    "Hampankatta",
    "Surathkal",
  ],

  Udupi: [
    "Manipal",
    "Malpe",
    "Brahmavar",
    "Kunjibettu",
    "Santhekatte",
  ],

  Davanagere: [
    "SS Layout",
    "PJ Extension",
    "Vidyanagar",
    "Shamanur",
    "Harihar",
  ],

  Shivamogga: [
    "Vinoba Nagar",
    "Durgigudi",
    "Gopi Circle",
    "Kuvempu Road",
    "Sagar Road",
  ],

  "Hubballi-Dharwad": [
    "Vidyanagar",
    "Keshwapur",
    "Gokul Road",
    "Navanagar",
    "Saptapur",
  ],

  Belagavi: [
    "Tilakwadi",
    "Shahapur",
    "Hindwadi",
    "Angol",
    "Camp",
  ],

  Tumakuru: [
    "SIT Extension",
    "Batawadi",
    "Kyathsandra",
    "Gubbi Gate",
  ],

  Hassan: [
    "BM Road",
    "Vijay Nagar",
    "Salagame Road",
    "Shantigrama Road",
  ],

  Mandya: [
    "V V Nagar",
    "Mysuru Road",
    "Ashok Nagar",
    "PES College Road",
  ],

  Chikkamagaluru: [
    "MG Road",
    "Vijayapura",
    "Jyothi Nagar",
    "Indavara Road",
  ],

  Ballari: [
    "Gandhi Nagar",
    "Cowl Bazaar",
    "Parvathi Nagar",
    "Infantry Road",
  ],

  Kalaburagi: [
    "Sedam Road",
    "Super Market",
    "Jewargi Road",
    "Vijay Nagar",
  ],

  Vijayapura: [
    "Solapur Road",
    "Station Road",
    "Jala Nagar",
    "Athani Road",
  ],

  Raichur: [
    "LBS Nagar",
    "Jawahar Nagar",
    "Gunj Road",
    "Station Road",
  ],
};

export const KARNATAKA_CITIES = Object.keys(
  KARNATAKA_SERVICE_AREAS
);

export function getAreasForCity(city) {
  return KARNATAKA_SERVICE_AREAS[city] || [];
}

export function isSupportedServiceArea(city) {
  return Object.prototype.hasOwnProperty.call(
    KARNATAKA_SERVICE_AREAS,
    city
  );
}
