import { useEffect } from 'react';
import { Circle, Polyline, useMap } from 'react-leaflet';
import { useGeolocation } from '../../hooks/useGeolocation';
import { useSessionStore } from '../../stores/sessionStore';

export default function UserLocation() {
    const map = useMap();
    const { location, startWatching, error } = useGeolocation({
        enableHighAccuracy: true,
        intervalMs: 5000,
    });

    const { isTracking, pathHistory, addPathPoint, currentLocation, updateLocation } = useSessionStore();

    useEffect(() => {
        startWatching();
    }, [startWatching]);

    useEffect(() => {
        if (location) {
            updateLocation(location);

            if (isTracking) {
                addPathPoint(location.lat, location.lng);
            }
        }
    }, [location, isTracking, addPathPoint, updateLocation]);

    useEffect(() => {
        if (location && !currentLocation) {
            map.flyTo([location.lat, location.lng], 16, { duration: 1.5 });
        }
    }, [location, currentLocation, map]);

    useEffect(() => {
        const handleRequest = () => {
            if (location) {
                map.flyTo([location.lat, location.lng], 16, { duration: 1.5 });
            }
        };

        window.addEventListener('requestUserLocation', handleRequest);
        return () => window.removeEventListener('requestUserLocation', handleRequest);
    }, [location, map]);

    if (error || !location) {
        return null;
    }

    return (
        <>
            {/* Subtle accuracy ring */}
            <Circle
                center={[location.lat, location.lng]}
                radius={location.accuracy}
                pathOptions={{
                    color: '#3B82F6',
                    fillColor: '#3B82F6',
                    fillOpacity: 0.05, // Much lower opacity
                    weight: 1,
                    dashArray: '5, 10', // Dashed for less "weight"
                }}
            />

            {/* Pulsing center dot (white ring + blue fill) */}
            <Circle
                center={[location.lat, location.lng]}
                radius={8}
                pathOptions={{
                    color: '#ffffff',
                    fillColor: '#3B82F6',
                    fillOpacity: 1,
                    weight: 3,
                }}
            />

            {/* Path trail when tracking */}
            {isTracking && pathHistory.length > 1 && (
                <Polyline
                    positions={pathHistory}
                    pathOptions={{
                        color: '#6366F1',
                        weight: 3,
                        opacity: 0.6,
                        lineCap: 'round',
                        lineJoin: 'round',
                        dashArray: '1, 6', // Dotted path for a cleaner look
                    }}
                />
            )}
        </>
    );
}
