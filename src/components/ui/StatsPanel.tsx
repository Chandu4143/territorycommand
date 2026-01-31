import { useTerritoryStore } from '../../stores/territoryStore';
import { useVisitStore } from '../../stores/visitStore';
import { getCoverageStats } from '../../utils/coverage';

export default function StatsPanel() {
    const { microzones, activeTerritoryId } = useTerritoryStore();
    const { getTodayVisits } = useVisitStore();

    if (!activeTerritoryId) {
        return null;
    }

    const stats = getCoverageStats(microzones);
    const todayVisits = getTodayVisits();

    return (
        <div className="stats-panel">
            <div className="stats-title">Today's Progress</div>

            <div className="stats-grid">
                <div className="stat-item">
                    <div className="stat-value complete">{stats.complete}</div>
                    <div className="stat-label">Complete</div>
                </div>
                <div className="stat-item">
                    <div className="stat-value partial">{stats.partial}</div>
                    <div className="stat-label">Partial</div>
                </div>
                <div className="stat-item">
                    <div className="stat-value unvisited">{stats.notVisited}</div>
                    <div className="stat-label">To Do</div>
                </div>
            </div>

            <div className="progress-bar">
                <div
                    className="progress-fill"
                    style={{ width: `${stats.percentComplete}%` }}
                />
            </div>

            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginTop: '12px',
                fontSize: '0.75rem',
                color: 'var(--color-text-secondary)'
            }}>
                <span>{stats.percentComplete}% complete</span>
                <span>{todayVisits.length} visits today</span>
            </div>
        </div>
    );
}
