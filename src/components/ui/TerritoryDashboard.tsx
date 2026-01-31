import { useState } from 'react';
import { useTerritoryStore } from '../../stores/territoryStore';
import { useVisitStore } from '../../stores/visitStore';
import { getCoverageStats } from '../../utils/coverage';
import { ChevronUp, ChevronDown, RefreshCw, Trash2, Map as MapIcon, Calendar } from 'lucide-react';

export default function TerritoryDashboard() {
    const { microzones, activeTerritoryId, territories, regenerateGrid, deleteTerritory, isLoading } = useTerritoryStore();
    const { getTodayVisits } = useVisitStore();
    const [isExpanded, setIsExpanded] = useState(false);

    const activeTerritory = territories.find(t => t.id === activeTerritoryId);

    if (!activeTerritoryId || !activeTerritory) {
        return null;
    }

    const stats = getCoverageStats(microzones);
    const todayVisits = getTodayVisits();

    const handleToggleExpand = () => setIsExpanded(!isExpanded);

    const handleRefreshGrid = async () => {
        if (window.confirm('This will reset all progress in this territory to regenerate the hexagonal grid. Continue?')) {
            await regenerateGrid(activeTerritoryId);
        }
    };

    const handleDelete = async () => {
        if (window.confirm('Are you sure you want to delete this territory? This cannot be undone.')) {
            await deleteTerritory(activeTerritoryId);
        }
    };

    return (
        <div className={`territory-dashboard ${isExpanded ? 'expanded' : ''}`}>
            {/* Handle/Toggle Area */}
            <div className="dashboard-handle" onClick={handleToggleExpand}>
                <div className="handle-bar"></div>
                <div className="dashboard-summary">
                    <div className="summary-left">
                        <span className="territory-name">{activeTerritory.name}</span>
                        <span className="coverage-percent">{stats.percentComplete}% Covered</span>
                    </div>
                    <div className="summary-right">
                        {isExpanded ? <ChevronDown size={20} /> : <ChevronUp size={20} />}
                    </div>
                </div>
                
                {/* Global Progress Bar (visible even when collapsed) */}
                <div className="progress-bar-mini">
                    <div
                        className="progress-fill"
                        style={{ width: `${stats.percentComplete}%` }}
                    />
                </div>
            </div>

            {/* Expanded Content */}
            {isExpanded && (
                <div className="dashboard-content">
                    <div className="stats-grid-mobile">
                        <div className="stat-card complete">
                            <span className="stat-num">{stats.complete}</span>
                            <span className="stat-desc">Complete</span>
                        </div>
                        <div className="stat-card partial">
                            <span className="stat-num">{stats.partial}</span>
                            <span className="stat-desc">Partial</span>
                        </div>
                        <div className="stat-card todo">
                            <span className="stat-num">{stats.notVisited}</span>
                            <span className="stat-desc">To Do</span>
                        </div>
                    </div>

                    <div className="dashboard-actions">
                        <div className="action-row">
                            <div className="action-info">
                                <Calendar size={16} />
                                <span>{todayVisits.length} visits today</span>
                            </div>
                            <div className="action-info">
                                <MapIcon size={16} />
                                <span>{microzones.length} micro-zones</span>
                            </div>
                        </div>

                        <div className="action-buttons">
                            <button 
                                className="btn btn-ghost" 
                                onClick={handleRefreshGrid}
                                disabled={isLoading}
                                style={{ flex: 1 }}
                            >
                                <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
                                Upgrade to Hexagons
                            </button>
                            <button 
                                className="btn btn-danger" 
                                onClick={handleDelete}
                                style={{ padding: '12px' }}
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
