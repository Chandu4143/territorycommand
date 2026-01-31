import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import { useEffect } from 'react';
import 'leaflet/dist/leaflet.css';
import TerritoryLayer from './TerritoryLayer';
import MicroZoneLayer from './MicroZoneLayer';
import StreetLayer from './StreetLayer';
import VisitMarkers from './VisitMarkers';
import UserLocation from './UserLocation';
import DrawingTools from './DrawingTools';
import { useTerritoryStore } from '../../stores/territoryStore';
import { getPolygonCenter } from '../../utils/microzones';

// Fix Leaflet default marker icons
import L from 'leaflet';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconUrl: markerIcon,
    iconRetinaUrl: markerIcon2x,
    shadowUrl: markerShadow,
});

// Component to handle map view changes
function MapViewController() {
    const map = useMap();
    const { territories, activeTerritoryId } = useTerritoryStore();

    useEffect(() => {
        const activeTerritory = territories.find(t => t.id === activeTerritoryId);
        if (activeTerritory && activeTerritory.polygon.length > 0) {
            const center = getPolygonCenter(activeTerritory.polygon);
            map.flyTo(center, 15, { duration: 1 });
        }
    }, [activeTerritoryId, territories, map]);

    useEffect(() => {
        const handleCenter = () => {
            const userLocEvent = new CustomEvent('requestUserLocation');
            window.dispatchEvent(userLocEvent);
        };

        window.addEventListener('centerOnUser', handleCenter);
        
        const handleTarget = (e: any) => {
            const { lat, lng } = e.detail;
            map.flyTo([lat, lng], 17, { duration: 1.5 });
        };

        window.addEventListener('centerOnTarget', handleTarget);

        return () => {
            window.removeEventListener('centerOnUser', handleCenter);
            window.removeEventListener('centerOnTarget', handleTarget);
        };
    }, [map]);

    return null;
}

interface MapViewProps {
    className?: string;
}

export default function MapView({ className }: MapViewProps) {
    const { isDrawing } = useTerritoryStore();

    // Default center (Hyderabad, India - can be changed based on user location)
    const defaultCenter: [number, number] = [17.385, 78.4867];
    const defaultZoom = 13;

    return (
        <div className={`map-container ${className || ''}`} style={{ height: '100%', width: '100%' }}>
            <MapContainer
                center={defaultCenter}
                zoom={defaultZoom}
                style={{ height: '100%', width: '100%' }}
                zoomControl={false}
            >
                {/* OpenStreetMap - Free! */}
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {/* Map View Controller */}
                <MapViewController />

                {/* Territory Polygon */}
                <TerritoryLayer />

                {/* Street Level Coverage */}
                <StreetLayer />

                {/* Micro-zones with coverage colors */}
                <MicroZoneLayer />

                {/* Visit Markers */}
                <VisitMarkers />

                {/* User Location + Path */}
                <UserLocation />

                {/* Drawing Tools (when in drawing mode) */}
                {isDrawing && <DrawingTools />}
            </MapContainer>
        </div>
    );
}
