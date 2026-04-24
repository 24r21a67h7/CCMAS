import { useEffect, useRef } from "react";
import "ol/ol.css";
import Map from "ol/Map";
import View from "ol/View";
import TileLayer from "ol/layer/Tile";
import OSM from "ol/source/OSM";
import { fromLonLat } from "ol/proj";
import Feature from "ol/Feature";
import Point from "ol/geom/Point";
import VectorLayer from "ol/layer/Vector";
import VectorSource from "ol/source/Vector";
import { Style, Icon } from "ol/style";

interface Props {
  lat: number;
  lng: number;
  zoom?: number;
  height?: number | string;
  className?: string;
}

const PIN_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='32' height='44' viewBox='0 0 32 44'>
    <path d='M16 0C7.2 0 0 7.2 0 16c0 11.5 14.4 26.6 15 27.2.6.6 1.4.6 2 0C17.6 42.6 32 27.5 32 16 32 7.2 24.8 0 16 0z' fill='#dc2626' stroke='#fff' stroke-width='2'/>
    <circle cx='16' cy='16' r='5.5' fill='#fff'/>
  </svg>`
)}`;

export function LocationMapView({ lat, lng, zoom = 15, height = 260, className }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<Map | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const coord = fromLonLat([lng, lat]);
    const source = new VectorSource({
      features: [new Feature({ geometry: new Point(coord) })],
    });
    const map = new Map({
      target: containerRef.current,
      layers: [
        new TileLayer({ source: new OSM() }),
        new VectorLayer({
          source,
          style: new Style({
            image: new Icon({ src: PIN_SVG, anchor: [0.5, 1], scale: 1 }),
          }),
        }),
      ],
      view: new View({ center: coord, zoom, minZoom: 4, maxZoom: 19 }),
      controls: [],
    });
    mapRef.current = map;
    const fixes = [50, 200, 500, 1000].map((ms) =>
      window.setTimeout(() => map.updateSize(), ms)
    );
    return () => {
      fixes.forEach((id) => window.clearTimeout(id));
      map.setTarget(undefined);
      mapRef.current = null;
    };
  }, [lat, lng, zoom]);

  return (
    <div
      ref={containerRef}
      className={className}
      style={{ height, width: "100%" }}
    />
  );
}
