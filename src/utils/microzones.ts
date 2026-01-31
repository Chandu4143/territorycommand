import type { MicroZone } from '../types';
import { MICROZONE_STATUS } from '../types';
import { v4 as uuidv4 } from 'uuid';

/**
 * Generates a grid of hexagonal micro-zones within a territory polygon
 * Hexagons provide a more organic and professional look for territory management
 */
export function generateMicroZones(
    territoryId: string,
    polygon: [number, number][],
    gridSize: number = 0.0008 // Adjusted for hex size (approx 100m)
): MicroZone[] {
    const bounds = getPolygonBounds(polygon);
    const microzones: MicroZone[] = [];

    // Calculate aspect ratio correction for longitude
    const avgLat = (bounds.minLat + bounds.maxLat) / 2;
    const lngCorrection = 1 / Math.cos((avgLat * Math.PI) / 180);

    // Hexagon math constants
    // Pointy-top hexes
    const r = gridSize; // Radius of hex (distance from center to vertex)
    const h = Math.sqrt(3) * r; // Hex width
    const vSpacing = (3 / 2) * r; // Vertical spacing between rows
    const hSpacing = h; // Horizontal spacing between centers

    // Generate grid
    let row = 0;
    for (let lat = bounds.minLat - r; lat < bounds.maxLat + r; lat += vSpacing) {
        const offset = (row % 2 === 0) ? 0 : hSpacing / 2;
        
        for (let lng = bounds.minLng - h; lng < bounds.maxLng + h; lng += hSpacing) {
            const centerLat = lat;
            const centerLng = (lng + offset) * lngCorrection;

            // Generate vertices for a pointy-top hexagon
            const vertices: [number, number][] = [];
            for (let i = 0; i < 6; i++) {
                const angleDeg = 60 * i - 30;
                const angleRad = (Math.PI / 180) * angleDeg;
                const vLat = centerLat + r * Math.sin(angleRad);
                const vLng = centerLng + (r * Math.cos(angleRad)) * lngCorrection;
                vertices.push([vLat, vLng]);
            }

            // Check if center is inside the territory polygon
            // Note: centerLng needs correction back for point-in-polygon logic which expects raw coordinates
            const rawCenterLng = lng + offset;
            if (isPointInPolygon([centerLat, rawCenterLng], polygon)) {
                microzones.push({
                    id: uuidv4(),
                    territoryId,
                    polygon: vertices,
                    status: MICROZONE_STATUS.NOT_VISITED,
                    visitCount: 0,
                });
            }
        }
        row++;
    }

    return microzones;
}

/**
 * Get bounding box of a polygon
 */
export function getPolygonBounds(polygon: [number, number][]): {
    minLat: number;
    maxLat: number;
    minLng: number;
    maxLng: number;
} {
    if (polygon.length === 0) return { minLat: 0, maxLat: 0, minLng: 0, maxLng: 0 };
    
    const lats = polygon.map((p) => p[0]);
    const lngs = polygon.map((p) => p[1]);

    return {
        minLat: Math.min(...lats),
        maxLat: Math.max(...lats),
        minLng: Math.min(...lngs),
        maxLng: Math.max(...lngs),
    };
}

/**
 * Ray-casting algorithm to check if a point is inside a polygon
 */
export function isPointInPolygon(
    point: [number, number],
    polygon: [number, number][]
): boolean {
    const [x, y] = point;
    let inside = false;

    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
        const [xi, yi] = polygon[i];
        const [xj, yj] = polygon[j];

        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
            inside = !inside;
        }
    }

    return inside;
}

/**
 * Find which micro-zone contains a given point
 */
export function findMicroZoneForPoint(
    point: [number, number],
    microzones: MicroZone[]
): MicroZone | undefined {
    return microzones.find((zone) => isPointInPolygon(point, zone.polygon));
}

/**
 * Calculate the center point of a polygon
 */
export function getPolygonCenter(polygon: [number, number][]): [number, number] {
    const bounds = getPolygonBounds(polygon);
    return [
        (bounds.minLat + bounds.maxLat) / 2,
        (bounds.minLng + bounds.maxLng) / 2,
    ];
}

/**
 * Calculate approximate area of a polygon in square meters
 */
export function calculatePolygonArea(polygon: [number, number][]): number {
    let area = 0;
    const n = polygon.length;

    for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        area += polygon[i][0] * polygon[j][1];
        area -= polygon[j][0] * polygon[i][1];
    }

    area = Math.abs(area) / 2;
    
    const avgLat = polygon.reduce((sum, p) => sum + p[0], 0) / n;
    const latMeters = 111320;
    const lngMeters = 111320 * Math.cos((avgLat * Math.PI) / 180);

    return area * latMeters * lngMeters;
}
