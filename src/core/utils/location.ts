import { getDistance } from "geolib";

// Campus locatie: Leeuwstraat 1, 9000 Gent
const CAMPUS_LAT = 51.0415185862617;
const CAMPUS_LNG = 3.7321675368556972;
const CAMPUS_RADIUS_METERS = 100;

/**
 * Check if user is on campus (within 100m of Leeuwstraat 1, Gent)
 */
export const isOnCampus = (userLat: number, userLng: number): boolean => {
  const distance = getDistance(
    { latitude: userLat, longitude: userLng },
    { latitude: CAMPUS_LAT, longitude: CAMPUS_LNG }
  );

  return distance <= CAMPUS_RADIUS_METERS;
};
