function toRadians(deg) {
  return (deg * Math.PI) / 180;
}


export function distanceInMeters(lat1, lng1, lat2, lng2) {
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return 6371000 * c;
}


export function bearingDegrees(lat1, lng1, lat2, lng2) {
  const phi1 = toRadians(lat1);
  const phi2 = toRadians(lat2);
  const dLng = toRadians(lng2 - lng1);
  const y = Math.sin(dLng) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLng);
  const deg = (Math.atan2(y, x) * 180) / Math.PI;
  return (deg + 360) % 360;
}


export function angleDifference(targetDeg, currentDeg) {
  let diff = (targetDeg - currentDeg) % 360;
  if (diff > 180) diff = diff - 360;
  if (diff < -180) diff = diff + 360;
  return diff;
}


export function getCompassHeading(event) {
  if (typeof event.webkitCompassHeading === "number") {
    return event.webkitCompassHeading;
  }
  if (event.alpha === null || event.alpha === undefined) {
    return null;
  }
  const a = toRadians(event.alpha);
  const b = toRadians(event.beta || 0);
  const g = toRadians(event.gamma || 0);
  const rA = -Math.cos(a) * Math.sin(g) - Math.sin(a) * Math.sin(b) * Math.cos(g);
  const rB = -Math.sin(a) * Math.sin(g) + Math.cos(a) * Math.sin(b) * Math.cos(g);
  let heading = (Math.atan2(rA, rB) * 180) / Math.PI;
  if (heading < 0) heading = heading + 360;
  return heading;
}


export function getDemoPosition(sourceList) {
  if (!sourceList?.length) return { lat: 15.8495, lng: 74.4977, accuracy: 5 };
  return { lat: sourceList[0].lat - 0.00018, lng: sourceList[0].lng, accuracy: 5 };
}


export function findNearbySources(sourceList, position, heading, maxMeters) {
  if (!position) return [];
  const FOV = 60;
  return sourceList
    .filter((s) => typeof s.lat === "number" && typeof s.lng === "number")
    .map((s) => {
      const distance = distanceInMeters(position.lat, position.lng, s.lat, s.lng);
      const bearing = bearingDegrees(position.lat, position.lng, s.lat, s.lng);
      const relativeAngle = heading !== null ? angleDifference(bearing, heading) : 0;
      return {
        source: s,
        distance: Math.round(distance),
        bearing,
        relativeAngle,
        leftPercent: 50 + (relativeAngle / FOV) * 100,
        inView: heading !== null && Math.abs(relativeAngle) <= FOV / 2
      };
    })
    .filter((item) => item.distance <= maxMeters)
    .sort((a, b) => a.distance - b.distance);
}


export function findNearestSafeSource(sourceList, position) {
  if (!position) return null;
  let best = null;
  for (const s of sourceList) {
    if (s.shownColor !== "green") continue;
    const distance = distanceInMeters(position.lat, position.lng, s.lat, s.lng);
    if (distance <= 1000 && (!best || distance < best.distance)) {
      best = {
        source: s,
        distance: Math.round(distance),
        bearing: bearingDegrees(position.lat, position.lng, s.lat, s.lng)
      };
    }
  }
  return best;
}
