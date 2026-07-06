/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

import { getPharmacies } from "../services/pharmacy.service";
import { getDistance } from "../lib/distance";

const Map = dynamic(
  () => import("../components/Map"),
  { ssr: false }
);

const JOS_LOCATIONS = [
  { name: "Rayfield", query: "Rayfield, Jos" },
  { name: "Bukuru", query: "Bukuru, Jos" },
  { name: "Terminus", query: "Terminus, Jos" },
  { name: "University of Jos", query: "University of Jos, Jos" },
  { name: "Tudun Wada", query: "Tudun Wada, Jos" },
  { name: "Angwan Rogo", query: "Angwan Rogo, Jos" },
  { name: "Farin Gada", query: "Farin Gada, Jos" },
  { name: "Dadin Kowa", query: "Dadin Kowa, Jos" },
  { name: "Rikkos", query: "Rikkos, Jos" },
  { name: "Lamingo", query: "Lamingo, Jos" },
];

export default function PharmacyPage() {
  const [location, setLocation] = useState<any>(null);
  const [pharmacies, setPharmacies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPharmacy, setSelectedPharmacy] = useState<any>(null);
  const [mapInstance, setMapInstance] = useState<any>(null);
  const [routeInfo, setRouteInfo] =
  useState<any>(null);
  const [selectedArea, setSelectedArea] =
  useState("");
  const [displayLocation, setDisplayLocation] =
  useState("Current Location");
  const [locationMode, setLocationMode] =
  useState<"gps" | "manual">("gps");

const [manualLocation, setManualLocation] =
  useState("");

const [searchingLocation, setSearchingLocation] =
  useState(false);
const loadCurrentLocation = async () => {
  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      const userLat = pos.coords.latitude;
      const userLng = pos.coords.longitude;

      setLocation({
        lat: userLat,
        lng: userLng,
        accuracy: pos.coords.accuracy,
        isPrecise: pos.coords.accuracy <= 1000,
      });

      setDisplayLocation("Current Location");

      await loadNearbyPharmacies(
        userLat,
        userLng
      );
    }
  );
};
const searchLocation = async (query: string) => {
  try {
    setLocationMode("manual");
    setSearchingLocation(true);

    const { geocodeLocation } = await import(
      "../lib/geocode"
    );

    const result = await geocodeLocation(query);
    setDisplayLocation(query);
    setLocation({
      lat: result.lat,
      lng: result.lng,
      accuracy: 0,
      isPrecise: true,
    });

    await loadNearbyPharmacies(
      result.lat,
      result.lng
    );
  } catch (error) {
    console.error(error);
    alert("Location not found");
  } finally {
    setSearchingLocation(false);
  }
};

 const handleManualSearch = async () => {
  if (!manualLocation.trim()) return;

  await searchLocation(manualLocation);
};

const estimateTravelTime = (
  distanceKm: number
) => {
  const avgSpeed = 30;

  return Math.ceil(
    (distanceKm / avgSpeed) * 60
  );
};
const loadNearbyPharmacies = async (
  lat: number,
  lng: number
) => {
  const data = await getPharmacies();

  const enriched = data.map((p: any) => ({
    ...p,
    distance: getDistance(
      lat,
      lng,
      p.latitude,
      p.longitude
    ),
  }));

  setPharmacies(
    enriched
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 10)
  );
};

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
  async (pos) => {
    console.log("coords", pos.coords);

    if (pos.coords.accuracy > 1000) {
  console.warn(
    `Low accuracy location detected: ${pos.coords.accuracy}m`
  );
}

    const userLat = pos.coords.latitude;
    const userLng = pos.coords.longitude;

   setLocation({
  lat: userLat,
  lng: userLng,
  accuracy: pos.coords.accuracy,
  isPrecise: pos.coords.accuracy <= 1000,
});
setDisplayLocation("Current Location");
await loadNearbyPharmacies(
  userLat,
  userLng
);

setLoading(false);
      },
      (err) => {
        console.error(err);
        alert("Location access failed");
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  }, []);
  useEffect(() => {
    if (
      !mapInstance ||
      !selectedPharmacy ||
      !location
    ) {
      return;
    }

    async function routeToPharmacy() {

      
      try {
        const { createRoute } = await import(
          "../lib/routing-controller"
        );

       const route = await createRoute(
  mapInstance,
  location,
  selectedPharmacy
);
console.log(
  "Creating route...",
  location,
  selectedPharmacy
);
console.log("Created route:", route);

setRouteInfo(route);
      } catch (error) {
  console.error(
    "Route creation failed:",
    error
  );

  alert(
    "Unable to create route. Check console."
  );
}
    }

    routeToPharmacy();
  }, [
    mapInstance,
    selectedPharmacy,
    location,
  ]);

  if (!location || loading) {
    return (
     <div className="p-8 flex items-center gap-3">
  <div className="h-5 w-5 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
  <span>Finding nearby pharmacies...</span>
</div>
    );
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-2">
  Nearby Pharmacies
</h1>

<p className="text-gray-600 mb-6">
  Find pharmacies closest to you and get directions instantly.
</p>
      <div className="mb-4">
  <div className="flex gap-2 mb-3">
    <button
    onClick={() => {
  setLocationMode("gps");
  setSelectedArea("");
  setManualLocation("");

  loadCurrentLocation();
}}
      className={`px-4 py-2 rounded ${
        locationMode === "gps"
          ? "bg-blue-600 text-white"
          : "bg-gray-200"
      }`}
    >
      📍 Use Current Location
    </button>

    <button
      onClick={() =>
        setLocationMode("manual")
      }
      className={`px-4 py-2 rounded ${
        locationMode === "manual"
          ? "bg-blue-600 text-white"
          : "bg-gray-200"
      }`}
    >
      🔍 Enter Location Manually
    </button>
  </div>
  {location && (
  <div className="mb-4 rounded-lg bg-gray-50 p-3 text-sm">
    Showing pharmacies near:

    <span className="ml-1 font-semibold">
      {displayLocation}
    </span>
    {console.log("manualLocation", manualLocation)}
    {location.accuracy &&
      location.accuracy > 1000 && (
        <div className="mt-2 text-amber-700">
          ⚠ Location is approximate.
          Results may not be exact.
        </div>
      )}
  </div>
)}
  {locationMode === "manual" && (
  <>
    <div className="flex gap-2 mb-3">
      <input
        type="text"
        placeholder="e.g. Rayfield, Jos"
        value={manualLocation}
        onChange={(e) =>
          setManualLocation(e.target.value)
        }
        className="border rounded p-2 flex-1"
      />

      <button
        onClick={handleManualSearch}
        disabled={searchingLocation}
        className="bg-green-600 text-white px-4 rounded"
      >
        {searchingLocation
          ? "Searching..."
          : "Search"}
      </button>
    </div>

    <div className="flex flex-wrap gap-2">
  {JOS_LOCATIONS.map((location) => (
    <button
      key={location.name}
      onClick={() => {
        setSelectedArea(location.name);
        setManualLocation(location.query);

        searchLocation(location.query);
      }}
      className={`px-3 py-1 text-sm rounded-full transition
      ${
        selectedArea === location.name
          ? "bg-blue-600 text-white"
          : "border hover:bg-gray-100"
      }`}
    >
      {location.name}
    </button>
  ))}
</div>
  </>
)}
</div>
{selectedPharmacy && (
  <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 p-3">
    <span className="text-sm text-gray-600">
      Routing to:
    </span>
    
  {routeInfo?.distance && routeInfo?.duration && (
  <div className="mt-2 text-sm">
    🚗 Distance: {(routeInfo.distance / 1000).toFixed(1)} km

    <br />

    ⏱ ETA: {Math.ceil(routeInfo.duration / 60)} mins
  </div>
)}


    <div className="font-semibold">
      {selectedPharmacy.name}
    </div>
  </div>
)}
<div className="mb-4 grid grid-cols-3 gap-3">
  <div className="rounded-lg border p-3 text-center">
    <div className="text-xl font-bold">
      {pharmacies.length}
    </div>
    <div className="text-xs text-gray-500">
      Pharmacies
    </div>
  </div>

  <div className="rounded-lg border p-3 text-center">
    <div className="text-xl font-bold">
      {pharmacies[0]?.distance?.toFixed(1) || "-"}
    </div>
    {pharmacies[0] && (
  <span className="rounded bg-green-100 px-2 py-1 text-xs text-green-700">
    Closest
  </span>
)}
    <div className="text-xs text-gray-500">
      Closest (km)
    </div>
  </div>

  <div className="rounded-lg border p-3 text-center">
    <div className="text-xl font-bold">
      {selectedArea || "GPS"}
    </div>
    <div className="text-xs text-gray-500">
      Area
    </div>
  </div>
</div>
{selectedPharmacy && (
  <div className="flex right-4 bottom-4 z-[1000] rounded-full bg-blue-600 px-4 py-2 text-sm text-white shadow">
    Navigating to {selectedPharmacy.name}
  </div>
)}
      <Map
  lat={location.lat}
  lng={location.lng}
  pharmacies={pharmacies}
  selectedPharmacy={selectedPharmacy}
  onMapReady={setMapInstance}
/>

      <div className="mt-6">
        <h2 className="text-xl font-bold mb-3">
          Top Nearby Pharmacies
        </h2>

        {pharmacies.map((p, index) => (
         <div
  key={p.id}
  onClick={() => {
    setSelectedPharmacy(p);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }}
  className={`
  mb-3 cursor-pointer rounded-lg p-4 transition
  ${
    selectedPharmacy?.id === p.id
      ? "border-2 border-blue-600 bg-blue-50"
      : "border hover:border-blue-300 hover:shadow-sm"
  }
`}
>
  <p className="font-semibold">
    {p.name}
  </p>

  <p className="text-sm text-gray-600">
    {p.address || "No address"}
  </p>

  <p className="mt-1 text-sm">
    📍 {p.distance.toFixed(2)} km away
  </p>
  <p className="text-sm text-gray-500">
  ⏱ ~{estimateTravelTime(p.distance)} mins
</p>
  <div className="mt-3 flex gap-2">
    {p.phone && (
      <a
        href={`tel:${p.phone}`}
        onClick={(e) =>
          e.stopPropagation()
        }
        className="rounded bg-green-600 px-3 py-1 text-sm text-white"
      >
        Call
      </a>
    )}

    <button
      onClick={(e) => {
        e.stopPropagation();

        setSelectedPharmacy(p);

        window.scrollTo({
          top: 0,
          behavior: "smooth",
        });
      }}
      className="rounded bg-blue-600 px-3 py-1 text-sm text-white"
    >
      Get Directions
    </button>
  </div>
</div>
        ))}
      </div>
    </div>
  );
}