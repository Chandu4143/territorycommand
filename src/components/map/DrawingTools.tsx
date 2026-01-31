import { useEffect, useRef, useState } from 'react';
import { FeatureGroup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Square, Circle as CircleIcon, Hexagon, X } from 'lucide-react';

// @ts-ignore
import 'leaflet-draw';
import 'leaflet-draw/dist/leaflet.draw.css';

import { useTerritoryStore } from '../../stores/territoryStore';
import TerritorySaveModal from '../ui/TerritorySaveModal';

export default function DrawingTools() {
    const map = useMap();
    const { createTerritory, setIsDrawing: setStoreDrawing } = useTerritoryStore();
    const [activeTool, setActiveTool] = useState<'polygon' | 'rectangle' | 'circle' | null>(null);
    const [tempPolygon, setTempPolygon] = useState<[number, number][] | null>(null);
    
    const drawnItemsRef = useRef<L.FeatureGroup | null>(null);
    const handlerRef = useRef<any>(null);

    useEffect(() => {
        // Create a feature group for drawn items
        const drawnItems = new L.FeatureGroup();
        drawnItemsRef.current = drawnItems;
        map.addLayer(drawnItems);

        const handleCreated = (event: any) => {
            const e = event as { layer: any, layerType: string };
            const layer = e.layer;
            drawnItems.addLayer(layer);

            let polygon: [number, number][] = [];

            if (e.layerType === 'circle') {
                // Approximate circle as a 32-sided polygon
                const center = layer.getLatLng();
                const radius = layer.getRadius();
                const points = 32;
                for (let i = 0; i < points; i++) {
                    const angle = (i * 2 * Math.PI) / points;
                    // Approximate lat/lng movement (simple but effective for small distances)
                    const dLat = (radius / 111320) * Math.cos(angle);
                    const dLng = (radius / (111320 * Math.cos(center.lat * Math.PI / 180))) * Math.sin(angle);
                    polygon.push([center.lat + dLat, center.lng + dLng]);
                }
            } else {
                // Polygon or Rectangle
                const latLngs = layer.getLatLngs()[0] as L.LatLng[];
                polygon = latLngs.map((ll) => [ll.lat, ll.lng]);
            }

            setTempPolygon(polygon);
            setActiveTool(null);
        };

        const drawEventCreated = (L as any).Draw.Event.CREATED;
        map.on(drawEventCreated, handleCreated);

        return () => {
            map.off(drawEventCreated, handleCreated);
            if (handlerRef.current) {
                handlerRef.current.disable();
            }
            if (drawnItemsRef.current) {
                map.removeLayer(drawnItemsRef.current);
            }
        };
    }, [map]);

    const stopDrawing = () => {
        if (handlerRef.current) {
            handlerRef.current.disable();
            handlerRef.current = null;
        }
        setActiveTool(null);
    };

    const startTool = (tool: 'polygon' | 'rectangle' | 'circle') => {
        stopDrawing();
        setActiveTool(tool);

        const options = {
            shapeOptions: {
                color: '#8B5CF6',
                fillColor: '#8B5CF6',
                fillOpacity: 0.2,
                weight: 3,
            }
        };

        let handler;
        if (tool === 'polygon') {
            handler = new (L as any).Draw.Polygon(map, {
                ...options,
                allowIntersection: false,
                drawError: { color: '#EF4444', message: 'Edges cannot cross!' }
            });
        } else if (tool === 'rectangle') {
            handler = new (L as any).Draw.Rectangle(map, options);
        } else {
            handler = new (L as any).Draw.Circle(map, options);
        }

        handlerRef.current = handler;
        handler.enable();
    };

    const handleSave = async (name: string) => {
        if (tempPolygon) {
            await createTerritory(name, tempPolygon);
            setStoreDrawing(false);
            if (navigator.vibrate) navigator.vibrate([50, 30, 50]);
        }
    };

    const handleCancel = () => {
        setStoreDrawing(false);
    };

    return (
        <>
            {/* Custom Drawing Toolbar */}
            <div className="drawing-toolbar-overlay">
                <div className="drawing-toolbar">
                    {!activeTool ? (
                        <>
                            <button className="draw-btn" onClick={() => startTool('polygon')}>
                                <Hexagon size={20} />
                                <span>Polygon</span>
                            </button>
                            <button className="draw-btn" onClick={() => startTool('rectangle')}>
                                <Square size={20} />
                                <span>Rectangle</span>
                            </button>
                            <button className="draw-btn" onClick={() => startTool('circle')}>
                                <CircleIcon size={20} />
                                <span>Circle</span>
                            </button>
                            <div className="draw-divider"></div>
                            <button className="draw-btn btn-danger" onClick={handleCancel}>
                                <X size={20} />
                            </button>
                        </>
                    ) : (
                        <div className="drawing-active-info">
                            <span>Drawing {activeTool}...</span>
                            <button className="btn btn-ghost" onClick={stopDrawing}>
                                Cancel
                            </button>
                        </div>
                    )}
                </div>
                <div className="drawing-hint">
                    {activeTool === 'polygon' && "Tap to add points. Tap first point to finish."}
                    {activeTool === 'rectangle' && "Drag to draw a box."}
                    {activeTool === 'circle' && "Drag to set circle radius."}
                    {!activeTool && "Select a tool to start drawing"}
                </div>
            </div>

            {/* Save Modal */}
            {tempPolygon && (
                <TerritorySaveModal 
                    onSave={handleSave} 
                    onCancel={() => setTempPolygon(null)} 
                />
            )}

            <FeatureGroup />
        </>
    );
}
