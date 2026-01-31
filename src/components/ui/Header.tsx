import { MapPin, ChevronDown, Plus, Globe, CloudOff } from 'lucide-react';
import { useTerritoryStore } from '../../stores/territoryStore';
import { useSessionStore } from '../../stores/sessionStore';
import { useState, useEffect } from 'react';
import TerritorySearch from './TerritorySearch';

export default function Header() {
    const [isOnline, setIsOnline] = useState(navigator.onLine);

    useEffect(() => {
        const handleOnline = () => setIsOnline(true);
        const handleOffline = () => setIsOnline(false);

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);
    const { territories, activeTerritoryId, setActiveTerritory, setIsDrawing, isDrawing } = useTerritoryStore();
    const { startSession, endSession, isTracking } = useSessionStore();

    const handleSessionToggle = async () => {
        if (isTracking) {
            await endSession();
            // Haptic feedback
            if (navigator.vibrate) {
                navigator.vibrate([100, 50, 100]);
            }
        } else if (activeTerritoryId) {
            await startSession(activeTerritoryId);
            // Haptic feedback
            if (navigator.vibrate) {
                navigator.vibrate(100);
            }
        }
    };

    const handleTerritorySelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const id = e.target.value;
        setActiveTerritory(id || null);
    };

    const handleNewTerritory = () => {
        console.log('Starting new territory drawing...');
        setIsDrawing(true);
    };

    return (
        <header className="header">
            <div className="header-left">
                <h1 className="header-title">
                    <MapPin size={24} />
                    <span>Territory Command</span>
                </h1>
                
                {/* Online Status */}
                <div className={`status-indicator ${isOnline ? 'online' : 'offline'}`} title={isOnline ? 'Cloud Synced' : 'Offline Mode'}>
                    {isOnline ? <Globe size={14} /> : <CloudOff size={14} />}
                    <span>{isOnline ? 'Live' : 'Offline'}</span>
                </div>
            </div>

            <div className="header-right">
                {/* Territory Selector */}
                <div className="territory-selector">
                    {territories.length > 0 ? (
                        <select
                            value={activeTerritoryId || ''}
                            onChange={handleTerritorySelect}
                            style={{
                                background: 'transparent',
                                border: 'none',
                                color: 'inherit',
                                font: 'inherit',
                                cursor: 'pointer',
                                outline: 'none',
                                appearance: 'none',
                                paddingRight: '24px',
                            }}
                        >
                            <option value="">Select Territory</option>
                            {territories.map((t) => (
                                <option key={t.id} value={t.id} style={{ background: '#1E293B' }}>
                                    {t.name}
                                </option>
                            ))}
                        </select>
                    ) : (
                        <span style={{ opacity: 0.7 }}>No territories</span>
                    )}
                    <ChevronDown size={16} />
                </div>

                {/* Search Import */}
                <TerritorySearch />

                {/* New Territory Button */}
                <button
                    className={`btn btn-ghost btn-icon ${isDrawing ? 'btn-primary' : ''}`}
                    onClick={handleNewTerritory}
                    title="Draw new territory"
                >
                    <Plus size={20} />
                </button>

                {/* Session Button */}
                <button
                    className={`btn session-btn ${isTracking ? 'active btn-danger' : 'btn-success'}`}
                    onClick={handleSessionToggle}
                    disabled={!activeTerritoryId && !isTracking}
                    style={{ minWidth: isTracking ? '80px' : '90px', padding: '8px 12px' }}
                >
                    {isTracking ? '● Stop' : '▶ Start'}
                </button>
            </div>
        </header>
    );
}
