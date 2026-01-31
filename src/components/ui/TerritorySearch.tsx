import { useState } from 'react';
import { Search, X, MapPin, Loader2 } from 'lucide-react';
import { useTerritoryStore } from '../../stores/territoryStore';

export default function TerritorySearch() {
    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [results, setResults] = useState<any[]>([]);
    const { createTerritory } = useTerritoryStore();

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!query.trim()) return;

        setIsLoading(true);
        try {
            // Use Nominatim API to search for boundaries
            const response = await fetch(
                `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
                    query
                )}&polygon_geojson=1&extratags=1`
            );
            const data = await response.json();
            setResults(data.filter((item: any) => item.geojson && (item.geojson.type === 'Polygon' || item.geojson.type === 'MultiPolygon')));
        } catch (error) {
            console.error('Search error:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleImport = async (result: any) => {
        let polygon: [number, number][] = [];

        if (result.geojson.type === 'Polygon') {
            polygon = result.geojson.coordinates[0].map((c: any) => [c[1], c[0]]);
        } else if (result.geojson.type === 'MultiPolygon') {
            // Take the largest polygon from multipolygon
            const largest = result.geojson.coordinates.reduce((a: any, b: any) => 
                a[0].length > b[0].length ? a : b
            );
            polygon = largest[0].map((c: any) => [c[1], c[0]]);
        }

        if (polygon.length > 0) {
            await createTerritory(result.display_name.split(',')[0], polygon);
            setIsOpen(false);
            setQuery('');
            setResults([]);
        }
    };

    return (
        <div className="territory-search-container">
            <button className="btn btn-ghost btn-icon" onClick={() => setIsOpen(true)} title="Search and Import">
                <Search size={20} />
            </button>

            {isOpen && (
                <div className="modal-overlay" onClick={() => setIsOpen(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2 className="modal-title">Import Territory</h2>
                            <button className="modal-close" onClick={() => setIsOpen(false)}>
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleSearch} className="search-form">
                            <input
                                type="text"
                                className="form-input"
                                placeholder="Enter Pincode, Ward, or City..."
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                autoFocus
                            />
                            <button type="submit" className="btn btn-primary" disabled={isLoading}>
                                {isLoading ? <Loader2 className="animate-spin" size={20} /> : "Search"}
                            </button>
                        </form>

                        <div className="search-results">
                            {results.length > 0 ? (
                                results.map((r, i) => (
                                    <div key={i} className="search-result-item" onClick={() => handleImport(r)}>
                                        <MapPin size={16} className="text-primary" />
                                        <div className="result-info">
                                            <div className="result-name">{r.display_name.split(',')[0]}</div>
                                            <div className="result-detail">{r.display_name.split(',').slice(1, 3).join(',')}</div>
                                        </div>
                                        <button className="btn btn-ghost btn-sm">Import</button>
                                    </div>
                                ))
                            ) : query && !isLoading ? (
                                <div className="empty-results">No boundaries found for "{query}". Try a specific pincode or ward.</div>
                            ) : null}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
