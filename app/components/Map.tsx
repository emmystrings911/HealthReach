/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import MapReady from "./MapReady";

/**
 * ---------------------------------------------------------------
 * MARKER COLORS — change these 3 lines to re-theme the whole map
 * ---------------------------------------------------------------
 */
const COLORS = {
  userLocation: "#2563EB", // blue-600  → "you are here"
  pharmacy: "#059669", // emerald-600 → regular pharmacy
  selectedPharmacy: "#DC2626", // red-600     → chosen/target pharmacy
};

/**
 * Builds a crisp SVG pin as a Leaflet divIcon so we don't depend on
 * external marker-icon.png/marker-shadow.png assets, and so every
 * marker can have its own color + size without shipping extra images.
 */
function pinIcon(color: string, size: "sm" | "md" | "lg" = "md") {
  const dims = { sm: 30, md: 38, lg: 48 }[size];
  const svg = `
    <svg width="${dims}" height="${dims}" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 0C7.03 0 3 4.03 3 9c0 6.75 9 15 9 15s9-8.25 9-15c0-4.97-4.03-9-9-9z"
            fill="${color}" stroke="white" stroke-width="1.2"/>
      <circle cx="12" cy="9" r="3.4" fill="white"/>
    </svg>`;
  return L.divIcon({
    html: svg,
    className: "", // strip Leaflet's default square styling
    iconSize: [dims, dims],
    iconAnchor: [dims / 2, dims], // tip of the pin points at the coordinate
    popupAnchor: [0, -dims],
  });
}

// A soft pulsing halo behind the user's own location so it reads
// instantly as "you", distinct from any pharmacy marker.
function userLocationIcon() {
  const size = 46;
  const svg = `
    <svg width="${size}" height="${size}" viewBox="0 0 46 46" xmlns="http://www.w3.org/2000/svg">
      <circle cx="23" cy="23" r="16" fill="${COLORS.userLocation}" opacity="0.18">
        <animate attributeName="r" values="12;18;12" dur="2.2s" repeatCount="indefinite"/>
        <animate attributeName="opacity" values="0.28;0.05;0.28" dur="2.2s" repeatCount="indefinite"/>
      </circle>
      <circle cx="23" cy="23" r="8" fill="${COLORS.userLocation}" stroke="white" stroke-width="3"/>
    </svg>`;
  return L.divIcon({
    html: svg,
    className: "",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

const userIcon = userLocationIcon();
const pharmacyIcon = pinIcon(COLORS.pharmacy, "md");
const selectedPharmacyIcon = pinIcon(COLORS.selectedPharmacy, "lg");

interface MapProps {
  lat: number;
  lng: number;
  pharmacies: any[];
  selectedPharmacy: any;
  onMapReady: (map: any) => void;
}

export default function Map({
  lat,
  lng,
  pharmacies,
  selectedPharmacy,
  onMapReady,
}: MapProps) {
  return (
    <div className="relative">
      <MapContainer
        center={[lat, lng]}
        zoom={14}
        style={{
          height: "500px",
          width: "100%",
          borderRadius: "0.75rem",
          zIndex: 0,
        }}
      >
        <MapReady
          onReady={onMapReady}
          user={{ lat, lng }}
          pharmacy={selectedPharmacy || { latitude: lat, longitude: lng }}
        />

        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          attribution="© OpenStreetMap © CARTO"
        />

        <Marker position={[lat, lng]} icon={userIcon}>
          <Popup>
            <b>Your Location</b>
          </Popup>
        </Marker>

        {pharmacies.map((p) => (
          <Marker
            key={p.id}
            position={[p.latitude, p.longitude]}
            icon={
              selectedPharmacy?.id === p.id
                ? selectedPharmacyIcon
                : pharmacyIcon
            }
            zIndexOffset={selectedPharmacy?.id === p.id ? 1000 : 0}
          >
            <Popup>
              <div>
                <b>{p.name}</b>
                <br />
                {p.address || "No address available"}
                <br />
                {p.phone && <>📞 {p.phone}</>}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Legend so users can read the colors at a glance */}
      <div className="absolute bottom-3 left-3 z-[400] rounded-lg bg-white/95 px-3 py-2 text-xs shadow-md backdrop-blur">
        <div className="flex items-center gap-2">
          <span
            className="inline-block h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: COLORS.userLocation }}
          />
          Your location
        </div>
        <div className="mt-1 flex items-center gap-2">
          <span
            className="inline-block h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: COLORS.pharmacy }}
          />
          Pharmacy
        </div>
        <div className="mt-1 flex items-center gap-2">
          <span
            className="inline-block h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: COLORS.selectedPharmacy }}
          />
          Selected / directions
        </div>
      </div>
    </div>
  );
}
