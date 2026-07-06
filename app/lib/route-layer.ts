/* eslint-disable @typescript-eslint/no-explicit-any */
import L from "leaflet";

let currentRoute: L.Polyline | null = null;

export function drawRoute(
  map: L.Map,
  routeGeoJSON: any
) {
  if (currentRoute) {
    map.removeLayer(currentRoute);
  }

  const coords =
    routeGeoJSON.features[0].geometry.coordinates.map(
      (c: [number, number]) => [c[1], c[0]]
    );

  currentRoute = L.polyline(coords, {
    weight: 5,
  }).addTo(map);

  map.fitBounds(currentRoute.getBounds());
}