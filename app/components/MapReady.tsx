/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect } from "react";
import { useMap } from "react-leaflet";

export default function MapReady({
  onReady,
  user,
  pharmacy,
}: {
  onReady: (map: any) => void;
  user: { lat: number; lng: number };
  pharmacy: { latitude: number; longitude: number };
}) {
  const map = useMap();

 useEffect(() => {
  map.fitBounds(
    [
      [user.lat, user.lng],
      [pharmacy.latitude, pharmacy.longitude],
    ],
    {
      padding: [80, 80],
    }
  );

  onReady(map);
}, [map, onReady, user, pharmacy]);

  return null;
}