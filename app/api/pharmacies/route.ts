import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest
) {
  const lat =
    request.nextUrl.searchParams.get("lat");

  const lng =
    request.nextUrl.searchParams.get("lng");

  if (!lat || !lng) {
    return NextResponse.json(
      { error: "Missing coordinates" },
      { status: 400 }
    );
  }

  const query = `
[out:json][timeout:25];
(
  node["amenity"="pharmacy"](around:5000,${lat},${lng});
  way["amenity"="pharmacy"](around:5000,${lat},${lng});
  relation["amenity"="pharmacy"](around:5000,${lat},${lng});
);
out center;
`;

  const response = await fetch(
  "https://overpass.kumi.systems/api/interpreter",
  {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "Accept": "application/json"
    },
    body: `data=${encodeURIComponent(query)}`
  }
);

  const data =
    await response.json();

  return NextResponse.json(data);
}