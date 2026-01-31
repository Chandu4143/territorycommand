import { Plus, Navigation, List, BarChart3 } from 'lucide-react';
import { useState } from 'react';
import { useSessionStore } from '../../stores/sessionStore';
import { useTerritoryStore } from '../../stores/territoryStore';
import VisitQuickAdd from '../visit/VisitQuickAdd';

interface FloatingActionsProps {
    onShowStats: () => void;
    onShowPlanner: () => void;
}

export default function FloatingActions({ onShowStats, onShowPlanner }: FloatingActionsProps) {
    const [showVisitModal, setShowVisitModal] = useState(false);
    const { currentLocation } = useSessionStore();
    const { activeTerritoryId } = useTerritoryStore();

    const handleAddVisit = () => {
        setShowVisitModal(true);
        // Haptic feedback
        if (navigator.vibrate) {
            navigator.vibrate(50);
        }
    };

    const handleCenterOnLocation = () => {
        // This will be handled by the map component
        const event = new CustomEvent('centerOnUser');
        window.dispatchEvent(event);

        if (navigator.vibrate) {
            navigator.vibrate(30);
        }
    };

    return (
        <>
            <div className="fab-container">
                {/* Stats Button */}
                <button
                    className="fab fab-secondary"
                    onClick={onShowStats}
                    title="View stats"
                >
                    <BarChart3 size={22} />
                </button>

                {/* Planner Button */}
                <button
                    className="fab fab-secondary"
                    onClick={onShowPlanner}
                    title="Daily planner"
                >
                    <List size={22} />
                </button>

                {/* Center on Location */}
                <button
                    className="fab fab-secondary"
                    onClick={handleCenterOnLocation}
                    title="Center on my location"
                    disabled={!currentLocation}
                >
                    <Navigation size={22} />
                </button>

                {/* Add Visit (Primary FAB) */}
                <button
                    className="fab"
                    onClick={handleAddVisit}
                    title="Add visit"
                    disabled={!activeTerritoryId}
                >
                    <Plus size={28} />
                </button>
            </div>

            {/* Visit Quick Add Modal */}
            {showVisitModal && (
                <VisitQuickAdd onClose={() => setShowVisitModal(false)} />
            )}
        </>
    );
}
