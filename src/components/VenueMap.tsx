import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Lang } from '../types';

interface Props {
  lang: Lang;
}

const VENUE_COORDS: [number, number] = [22.97305, 72.45025];
const GAUSHALA_COORDS: [number, number] = [24.07033, 71.59910];

export const VenueMap: React.FC<Props> = ({ lang }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const venueMarkerRef = useRef<L.Marker | null>(null);
  const gaushalaMarkerRef = useRef<L.Marker | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, { scrollWheelZoom: false }).setView(VENUE_COORDS, 13);
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Tiles &copy; Esri',
      maxZoom: 18,
    }).addTo(map);

    venueMarkerRef.current = L.marker(VENUE_COORDS)
      .addTo(map)
      .bindPopup("<b>Eve's Garden Cricket Ground</b><br/>PPL 09 Day-Night Venue · Ahmedabad")
      .openPopup();

    gaushalaMarkerRef.current = L.marker(GAUSHALA_COORDS)
      .addTo(map)
      .bindPopup('<b>Shree Jalaram Gaushala, Bhabhar</b><br/>Bhabhar, Banaskantha · jalaramgauseva.org');

    mapRef.current = map;
    const timer = setTimeout(() => map.invalidateSize(), 150);
    return () => {
      clearTimeout(timer);
      map.remove();
      mapRef.current = null;
    };
  }, []);

  const focusVenue = () => {
    mapRef.current?.flyTo(VENUE_COORDS, 14);
    venueMarkerRef.current?.openPopup();
  };

  const focusGaushala = () => {
    mapRef.current?.flyTo(GAUSHALA_COORDS, 12);
    gaushalaMarkerRef.current?.openPopup();
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-bold text-slate-300">
          {lang === 'gu' ? 'ઈન્ટરેક્ટિવ લોકેશન મેપ' : 'Interactive Location Map'}
        </span>
        <div className="flex gap-1.5">
          <button type="button" onClick={focusVenue} className="px-2.5 py-1 rounded-lg bg-amber-500 text-navy-950 font-extrabold text-[11px]">
            Eve's Garden
          </button>
          <button type="button" onClick={focusGaushala} className="px-2.5 py-1 rounded-lg bg-navy-800 hover:bg-navy-700 text-amber-300 font-bold text-[11px]">
            Jalaram Gaushala
          </button>
        </div>
      </div>
      <div ref={containerRef} className="w-full h-72 rounded-xl overflow-hidden border border-white/15 z-10" />
    </div>
  );
};
