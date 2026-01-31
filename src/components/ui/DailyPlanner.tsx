import { useTerritoryStore } from '../../stores/territoryStore';
import { useSessionStore } from '../../stores/sessionStore';
import { findNearestUncovered } from '../../utils/coverage';
import { Navigation2, CheckCircle2 } from 'lucide-react';

export default function DailyPlanner() {
    const { microzones, activeTerritoryId } = useTerritoryStore();
    const { currentLocation } = useSessionStore();

    if (!activeTerritoryId) return null;

    // Default to a central point if location is not available yet
    const currentPos: [number, number] = currentLocation 
        ? [currentLocation.lat, currentLocation.lng] 
        : [0, 0];

    const nearestTargets = currentPos[0] !== 0 
        ? findNearestUncovered(currentPos, microzones, 5)
        : [];

    const handleFocusTarget = (latLng: [number, number][]) => {
        // Find center of polygon
        const lat = latLng.reduce((sum, p) => sum + p[0], 0) / latLng.length;
        const lng = latLng.reduce((sum, p) => sum + p[1], 0) / latLng.length;
        
        // Dispatch event for MapView to pick up
        const event = new CustomEvent('centerOnTarget', { detail: { lat, lng } });
        window.dispatchEvent(event);
    };

    return (
        <div className="planner-panel">
            <div className="stats-title">Daily Planner</div>
            
            {!currentLocation && (
                <div className="planner-hint">
                    Waiting for your GPS location to suggest targets...
                </div>
            )}

            {currentLocation && nearestTargets.length === 0 && (
                <div className="planner-empty">
                    <CheckCircle2 size={32} className="text-success" />
                    <p>All zones covered! Great job.</p>
                </div>
            )}

            <div className="target-list">
                {nearestTargets.map((zone, i) => {
                    return (
                        <div key={zone.id} className="target-item" onClick={() => handleFocusTarget(zone.polygon)}>
                            <div className="target-rank">{i + 1}</div>
                            <div className="target-info">
                                <div className="target-name">Target Zone {zone.id.slice(0, 4)}</div>
                                <div className="target-distance">
                                    <Navigation2 size={12} />
                                    <span>Next point of interest</span>
                                </div>
                            </div>
                            <button className="btn btn-ghost btn-sm">Go</button>
                        </div>
                    );
                })}
            </div>

            <div className="planner-footer">
                <p>Optimization: Closest First</p>
            </div>
        </div>
    );
}
