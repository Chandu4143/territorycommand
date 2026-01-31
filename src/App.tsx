import { useEffect, useState } from 'react';
import MapView from './components/map/MapView';
import Header from './components/ui/Header';
import FloatingActions from './components/ui/FloatingActions';
import TerritoryDashboard from './components/ui/TerritoryDashboard';
import DailyPlanner from './components/ui/DailyPlanner';
import { useTerritoryStore } from './stores/territoryStore';
import { useVisitStore } from './stores/visitStore';
import { useSessionStore } from './stores/sessionStore';
import { MapPin, Plus } from 'lucide-react';

export default function App() {
  const [showStats, setShowStats] = useState(true);
  const [showPlanner, setShowPlanner] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { loadTerritories, territories, activeTerritoryId, setIsDrawing, isDrawing } = useTerritoryStore();
  const { loadVisits } = useVisitStore();
  const { loadActiveSession } = useSessionStore();

  // Load data on mount and catch errors
  useEffect(() => {
    const init = async () => {
      try {
        await loadTerritories();
        await loadActiveSession();
      } catch (err: any) {
        setErrorMsg(`Init Error: ${err.message || String(err)}`);
      }
    };

    const handleGlobalError = (event: ErrorEvent) => {
      setErrorMsg(`Runtime Error: ${event.message}`);
    };

    window.addEventListener('error', handleGlobalError);
    init();

    return () => window.removeEventListener('error', handleGlobalError);
  }, [loadTerritories, loadActiveSession]);

  // Load visits when territory changes
  useEffect(() => {
    if (activeTerritoryId) {
      loadVisits(activeTerritoryId);
    }
  }, [activeTerritoryId, loadVisits]);

  const handleShowStats = () => {
    setShowStats(!showStats);
    setShowPlanner(false);
  };

  const handleShowPlanner = () => {
    setShowPlanner(!showPlanner);
    setShowStats(false);
  };

  const handleStartDrawing = () => {
    console.log('Starting territory drawing from empty state...');
    setIsDrawing(true);
  };

  return (
    <div className="app-container">
      <Header />

      <div className="map-container">
        {errorMsg && (
          <div style={{
            position: 'absolute',
            top: 20,
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(239, 68, 68, 0.9)',
            color: 'white',
            padding: '12px 24px',
            borderRadius: '8px',
            zIndex: 1000,
            boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
            textAlign: 'center',
            maxWidth: '90%'
          }}>
            <strong>⚠️ App Error</strong>
            <p style={{ fontSize: '0.875rem', marginTop: '4px' }}>{errorMsg}</p>
            <button
              onClick={() => window.location.reload()}
              style={{ marginTop: '8px', padding: '4px 12px', borderRadius: '4px', border: '1px solid white', background: 'transparent', color: 'white', cursor: 'pointer' }}
            >
              Reload Page
            </button>
          </div>
        )}
        <MapView />

        {/* Territory Dashboard (Mobile Bottom Sheet) */}
        {activeTerritoryId && <TerritoryDashboard />}

        {/* Planner Panel */}
        {showPlanner && activeTerritoryId && <DailyPlanner />}

        {/* Empty State */}
        {territories.length === 0 && !isDrawing && (
          <div className="empty-state" style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.9)',
            zIndex: 50,
          }}>
            <MapPin size={64} />
            <h2 className="empty-state-title">Welcome to Territory Command</h2>
            <p className="empty-state-text">
              Draw your first territory on the map to get started. Click the + button in the header or the button below.
            </p>
            <button className="btn btn-primary" onClick={handleStartDrawing}>
              <Plus size={20} />
              Draw Territory
            </button>
          </div>
        )}

        {/* Floating Actions */}
        <FloatingActions
          onShowStats={handleShowStats}
          onShowPlanner={handleShowPlanner}
        />
      </div>
    </div>
  );
}
