import { Polygon, Tooltip } from 'react-leaflet';
import { useTerritoryStore } from '../../stores/territoryStore';
import { MICROZONE_STATUS } from '../../types';
import { useState } from 'react';

const statusColors = {
    [MICROZONE_STATUS.NOT_VISITED]: {
        color: 'rgba(255, 255, 255, 0.4)', // Subtle white border
        fillColor: '#EF4444',
        fillOpacity: 0.15,
    },
    [MICROZONE_STATUS.PARTIAL]: {
        color: 'rgba(255, 255, 255, 0.6)',
        fillColor: '#F59E0B',
        fillOpacity: 0.25,
    },
    [MICROZONE_STATUS.COMPLETE]: {
        color: 'rgba(255, 255, 255, 0.8)',
        fillColor: '#10B981',
        fillOpacity: 0.3,
    },
};

const statusLabels = {
    [MICROZONE_STATUS.NOT_VISITED]: 'Not Visited',
    [MICROZONE_STATUS.PARTIAL]: 'Partially Covered',
    [MICROZONE_STATUS.COMPLETE]: 'Complete',
};

export default function MicroZoneLayer() {
    const { microzones, updateMicroZoneStatus } = useTerritoryStore();
    const [hoveredZone, setHoveredZone] = useState<string | null>(null);

    if (microzones.length === 0) {
        return null;
    }

    const handleZoneClick = async (zoneId: string, currentStatus: number) => {
        const nextStatus = (currentStatus + 1) % 3;
        await updateMicroZoneStatus(zoneId, nextStatus);

        if (navigator.vibrate) {
            navigator.vibrate(50);
        }
    };

    return (
        <>
            {microzones.map((zone) => {
                const isHovered = hoveredZone === zone.id;
                const baseStyle = statusColors[zone.status as keyof typeof statusColors];
                
                return (
                    <Polygon
                        key={zone.id}
                        positions={zone.polygon}
                        pathOptions={{
                            ...baseStyle,
                            weight: isHovered ? 2 : 0.5,
                            fillOpacity: isHovered ? baseStyle.fillOpacity + 0.2 : baseStyle.fillOpacity,
                        }}
                        eventHandlers={{
                            click: () => handleZoneClick(zone.id, zone.status),
                            mouseover: () => setHoveredZone(zone.id),
                            mouseout: () => setHoveredZone(null),
                        }}
                    >
                        <Tooltip direction="top" offset={[0, -10]} opacity={0.9}>
                            <div style={{ padding: '4px', fontSize: '12px' }}>
                                <strong style={{ display: 'block', marginBottom: '4px' }}>{statusLabels[zone.status as keyof typeof statusLabels]}</strong>
                                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px' }}>
                                    <span>Visits:</span>
                                    <span>{zone.visitCount}</span>
                                </div>
                                <div style={{ marginTop: '8px', fontSize: '10px', opacity: 0.7, fontStyle: 'italic', textAlign: 'center' }}>
                                    Click to update status
                                </div>
                            </div>
                        </Tooltip>
                    </Polygon>
                );
            })}
        </>
    );
}
