import { Polyline, Tooltip } from 'react-leaflet';
import { useTerritoryStore } from '../../stores/territoryStore';
import { useSessionStore } from '../../stores/sessionStore';
import { useEffect } from 'react';
import { calculateDistance } from '../../utils/coverage';

export default function StreetLayer() {
    const { streets, updateStreetStatus } = useTerritoryStore();
    const { currentLocation, isTracking } = useSessionStore();

    // Check for street coverage when user moves
    useEffect(() => {
        if (!isTracking || !currentLocation || streets.length === 0) return;

        // Find nearest street segment and mark as covered if within 20m
        streets.forEach(street => {
            if (street.isCovered) return;

            // Simple proximity check for each point in the street
            const isNear = street.points.some(p => {
                const dist = calculateDistance([currentLocation.lat, currentLocation.lng], p);
                return dist < 20; // 20 meters threshold
            });

            if (isNear) {
                updateStreetStatus(street.id, true);
            }
        });
    }, [currentLocation, isTracking, streets, updateStreetStatus]);

    if (streets.length === 0) return null;

    return (
        <>
            {streets.map((street) => (
                <Polyline
                    key={street.id}
                    positions={street.points}
                    pathOptions={{
                        color: street.isCovered ? '#10B981' : '#94A3B8',
                        weight: street.isCovered ? 4 : 2,
                        opacity: street.isCovered ? 0.8 : 0.3,
                        lineCap: 'round',
                        lineJoin: 'round',
                    }}
                >
                    <Tooltip sticky>
                        <span>{street.name || 'Unnamed Street'}</span>
                        <br />
                        <small>{street.isCovered ? 'Covered ✓' : 'Remaining'}</small>
                    </Tooltip>
                </Polyline>
            ))}
        </>
    );
}
