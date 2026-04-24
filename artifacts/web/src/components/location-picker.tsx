import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, MapPin, Crosshair, Search } from "lucide-react";

L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

export interface LocationPickerValue {
  address: string;
  lat: number | null;
  lng: number | null;
}

interface Props {
  value: LocationPickerValue;
  onChange: (v: LocationPickerValue) => void;
  cityHint?: string;
  stateHint?: string;
}

const INDIA_CENTER: [number, number] = [22.9734, 78.6569];

function ClickHandler({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function Recenter({ center, zoom }: { center: [number, number] | null; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    if (center) map.flyTo(center, zoom, { duration: 0.6 });
  }, [center, zoom, map]);
  return null;
}

export function LocationPicker({ value, onChange, cityHint, stateHint }: Props) {
  const [searching, setSearching] = useState(false);
  const [reverse, setReverse] = useState(false);
  const [hint, setHint] = useState<string>("");
  const debounceRef = useRef<number | null>(null);
  const lastGeocoded = useRef<string>("");

  const center: [number, number] | null = useMemo(
    () => (value.lat != null && value.lng != null ? [value.lat, value.lng] : null),
    [value.lat, value.lng]
  );

  const geocode = useCallback(
    async (query: string) => {
      const q = query.trim();
      if (!q || q.length < 3) return;
      if (q === lastGeocoded.current) return;
      lastGeocoded.current = q;
      setSearching(true);
      setHint("");
      try {
        const parts = [q, cityHint, stateHint, "India"].filter(Boolean).join(", ");
        const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=in&q=${encodeURIComponent(parts)}`;
        const res = await fetch(url, { headers: { Accept: "application/json" } });
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          const lat = parseFloat(data[0].lat);
          const lng = parseFloat(data[0].lon);
          onChange({ address: query, lat, lng });
          setHint(`Pinned: ${data[0].display_name}`);
        } else {
          setHint("Could not find that address. Click on the map to drop a pin manually.");
        }
      } catch {
        setHint("Map search unavailable. Click on the map to drop a pin manually.");
      } finally {
        setSearching(false);
      }
    },
    [cityHint, stateHint, onChange]
  );

  const reverseGeocode = useCallback(async (lat: number, lng: number) => {
    setReverse(true);
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`;
      const res = await fetch(url, { headers: { Accept: "application/json" } });
      const data = await res.json();
      const display = data?.display_name as string | undefined;
      if (display) {
        lastGeocoded.current = display;
        onChange({ address: display, lat, lng });
        setHint("Address auto-filled from map pin.");
      } else {
        onChange({ address: value.address, lat, lng });
      }
    } catch {
      onChange({ address: value.address, lat, lng });
    } finally {
      setReverse(false);
    }
  }, [onChange, value.address]);

  const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value;
    onChange({ ...value, address: next });
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    debounceRef.current = window.setTimeout(() => geocode(next), 800);
  };

  const handleManualSearch = () => {
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    geocode(value.address);
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setHint("Geolocation is not available in this browser.");
      return;
    }
    setHint("Getting your location…");
    navigator.geolocation.getCurrentPosition(
      (pos) => reverseGeocode(pos.coords.latitude, pos.coords.longitude),
      () => setHint("Could not access your location. Click on the map instead."),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleMapClick = (lat: number, lng: number) => {
    reverseGeocode(lat, lng);
  };

  return (
    <div className="space-y-2">
      <Label htmlFor="location" className="text-slate-200">
        Specific Location <span className="text-red-400">*</span>
      </Label>

      <div className="flex gap-2">
        <Input
          id="location"
          value={value.address}
          onChange={handleAddressChange}
          required
          placeholder="School gate, market, park, address..."
          className="bg-slate-700 border-slate-500 text-white placeholder:text-slate-400"
          data-testid="input-location"
        />
        <Button
          type="button"
          variant="outline"
          onClick={handleManualSearch}
          disabled={searching || !value.address}
          className="border-slate-500 text-slate-200 hover:bg-slate-700"
          title="Search and pinpoint on map"
        >
          {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={handleUseMyLocation}
          className="border-slate-500 text-slate-200 hover:bg-slate-700"
          title="Use my current location"
        >
          <Crosshair className="h-4 w-4" />
        </Button>
      </div>

      <div className="rounded-md overflow-hidden border border-slate-600 relative" style={{ height: 280 }}>
        <MapContainer
          center={center ?? INDIA_CENTER}
          zoom={center ? 16 : 5}
          style={{ height: "100%", width: "100%" }}
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; OpenStreetMap'
            url="https://{s}.tile.openstreetmap.org/{z}/{y}/{x}.png"
          />
          <ClickHandler onPick={handleMapClick} />
          <Recenter center={center} zoom={16} />
          {center && <Marker position={center} />}
        </MapContainer>
        {reverse && (
          <div className="absolute top-2 left-2 bg-slate-900/80 text-slate-100 text-xs rounded px-2 py-1 flex items-center gap-1">
            <Loader2 className="h-3 w-3 animate-spin" /> Looking up address…
          </div>
        )}
      </div>

      <div className="flex items-start gap-2 text-xs text-slate-300">
        <MapPin className="h-3.5 w-3.5 mt-0.5 text-blue-300 shrink-0" />
        <span>
          {center
            ? <>Pinned at <span className="font-mono text-blue-200">{center[0].toFixed(5)}, {center[1].toFixed(5)}</span>. Click the map to move the pin.</>
            : <>Type an address above, click the map, or use the locate button to pinpoint the last seen location.</>}
        </span>
      </div>

      {hint && <p className="text-xs text-slate-400 italic">{hint}</p>}
    </div>
  );
}
