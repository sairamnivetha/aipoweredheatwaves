import React, { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Circle, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';

// Fix default icon issue in bundlers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const hospitalIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const coolingIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

function MapRecenter({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView([center.lat, center.lon], 12, { animate: true });
    }
  }, [center]);
  return null;
}

export default function HeatMap({ geoRisk, hospitals }) {
  const [layers, setLayers] = useState({
    heatZones: true,
    hospitals: true,
    coolingCenters: true,
  });

  if (!geoRisk) return null;

  const center = geoRisk.center;

  return (
    <div className="relative h-full">
      {/* Layer Toggles */}
      <div className="absolute top-3 right-3 z-[1000] glass rounded-xl p-3 space-y-2 text-xs">
        {[
          { key: 'heatZones', label: '🔥 Heat Zones', color: 'text-red-400' },
          { key: 'hospitals', label: '🏥 Hospitals', color: 'text-blue-400' },
          { key: 'coolingCenters', label: '❄️ Cooling Centers', color: 'text-green-400' },
        ].map(({ key, label, color }) => (
          <label key={key} className={`flex items-center gap-2 cursor-pointer ${color}`}>
            <input
              type="checkbox"
              checked={layers[key]}
              onChange={() => setLayers((l) => ({ ...l, [key]: !l[key] }))}
              className="rounded"
            />
            {label}
          </label>
        ))}
      </div>

      <MapContainer
        center={[center.lat, center.lon]}
        zoom={12}
        style={{ height: '100%', width: '100%' }}
      >
        <MapRecenter center={center} />
        <TileLayer
          attribution='&copy; <a href="https://openstreetmap.org">OSM</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Heat Zones */}
        {layers.heatZones && geoRisk.heat_zones?.map((zone, i) => (
          <Circle
            key={`hz-${i}`}
            center={[zone.lat, zone.lon]}
            radius={zone.radius_m}
            pathOptions={{
              color: zone.color,
              fillColor: zone.color,
              fillOpacity: 0.35,
              weight: 2,
            }}
          >
            <Popup>
              <strong>{zone.name}</strong><br />
              Intensity: {(zone.intensity * 100).toFixed(0)}%
            </Popup>
          </Circle>
        ))}

        {/* Hospitals */}
        {layers.hospitals && hospitals?.hospitals?.map((h, i) => (
          <Marker key={`h-${i}`} position={[h.lat, h.lon]} icon={hospitalIcon}>
            <Popup>
              <strong>{h.name}</strong><br />
              Beds: {h.beds}<br />
              Heat Readiness: {h.heat_readiness_score}%
            </Popup>
          </Marker>
        ))}

        {/* Cooling Centers */}
        {layers.coolingCenters && geoRisk.cooling_centers?.map((c, i) => (
          <Marker key={`c-${i}`} position={[c.lat, c.lon]} icon={coolingIcon}>
            <Popup>
              <strong>❄️ {c.name}</strong><br />
              Cooling Center
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
