/* eslint-disable @typescript-eslint/no-explicit-any */
import { getRoute } from "./ors-service";
import { drawRoute } from "./route-layer";

export async function createRoute(
  map: any,
  user: { lat: number; lng: number },
  pharmacy: any
) {
  const route = await getRoute(
    [user.lat, user.lng],
    [pharmacy.latitude, pharmacy.longitude]
  );

  drawRoute(map, route);

  return {
    distance:
      route.features[0].properties.summary
        .distance,

    duration:
      route.features[0].properties.summary
        .duration,
  };
}