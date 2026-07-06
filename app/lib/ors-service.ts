export async function getRoute(
  start: [number, number],
  end: [number, number]
) {
  const API_KEY = process.env.NEXT_PUBLIC_ORS_KEY;

  const res = await fetch(
    "https://api.openrouteservice.org/v2/directions/driving-car/geojson",
    {
      method: "POST",
      headers: {
        Authorization: API_KEY!,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        coordinates: [
          [start[1], start[0]],
          [end[1], end[0]],
        ],
      }),
    }
  );

  if (!res.ok) {
    throw new Error("Route request failed");
  }

  return res.json();
}