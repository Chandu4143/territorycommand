import { Polygon } from 'react-leaflet';
import { useTerritoryStore } from '../../stores/territoryStore';

export default function TerritoryLayer() {
    const { territories, activeTerritoryId } = useTerritoryStore();

    const activeTerritory = territories.find(t => t.id === activeTerritoryId);

    if (!activeTerritory || activeTerritory.polygon.length === 0) {
        return null;
    }

    return (
        <Polygon
            positions={activeTerritory.polygon}
            pathOptions={{
                color: '#8B5CF6', // Purple border
                weight: 4,
                fillColor: '#8B5CF6',
                fillOpacity: 0.03,
                lineJoin: 'round',
                lineCap: 'round',
            }}
        />
    );
}
