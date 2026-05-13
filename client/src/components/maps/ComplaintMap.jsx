import L from 'leaflet';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';

import { env } from '../../config/env.js';

// Default marker icon fix for Leaflet + Webpack/Vite
const defaultIcon = L.icon({
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = defaultIcon;

export const ComplaintMap = ({ points = [], height = 420 }) => (
  <div className="overflow-hidden rounded-xl border border-slate-200" style={{ height }}>
    <MapContainer center={env.mapCenter} zoom={env.mapZoom} className="h-full w-full">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {points.map((p, i) => {
        const [lng, lat] = p.location?.coordinates ?? [];
        if (!lat || !lng) return null;
        return (
          <Marker key={i} position={[lat, lng]}>
            <Popup>
              <div className="text-xs">
                <p className="font-semibold capitalize">{p.category}</p>
                <p className="text-slate-500">Priority: {p.priority}</p>
                <p className="text-slate-500">Status: {p.status}</p>
              </div>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  </div>
);
