import type { MicroZone } from '../types';
import { MICROZONE_STATUS } from '../types';

/**
 * Calculate the overall coverage percentage for a territory
 */
export function calculateTerritoryCompletion(microzones: MicroZone[]): number {
    if (microzones.length === 0) return 0;

    const weights = {
        [MICROZONE_STATUS.NOT_VISITED]: 0,
        [MICROZONE_STATUS.PARTIAL]: 0.5,
        [MICROZONE_STATUS.COMPLETE]: 1,
    };

    const totalScore = microzones.reduce(
        (sum, zone) => sum + weights[zone.status as keyof typeof weights],
        0
    );

    return Math.round((totalScore / microzones.length) * 100);
}

/**
 * Get coverage statistics
 */
export function getCoverageStats(microzones: MicroZone[]): {
    total: number;
    notVisited: number;
    partial: number;
    complete: number;
    percentComplete: number;
} {
    const stats = {
        total: microzones.length,
        notVisited: 0,
        partial: 0,
        complete: 0,
        percentComplete: 0,
    };

    microzones.forEach((zone) => {
        switch (zone.status) {
            case MICROZONE_STATUS.NOT_VISITED:
                stats.notVisited++;
                break;
            case MICROZONE_STATUS.PARTIAL:
                stats.partial++;
                break;
            case MICROZONE_STATUS.COMPLETE:
                stats.complete++;
                break;
        }
    });

    stats.percentComplete = calculateTerritoryCompletion(microzones);
    return stats;
}

/**
 * Calculate distance between two lat/lng points in meters (Haversine formula)
 */
export function calculateDistance(
    point1: [number, number],
    point2: [number, number]
): number {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = (point1[0] * Math.PI) / 180;
    const φ2 = (point2[0] * Math.PI) / 180;
    const Δφ = ((point2[0] - point1[0]) * Math.PI) / 180;
    const Δλ = ((point2[1] - point1[1]) * Math.PI) / 180;

    const a =
        Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
        Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
}

/**
 * Calculate total path distance in meters
 */
export function calculatePathDistance(path: [number, number][]): number {
    if (path.length < 2) return 0;

    let distance = 0;
    for (let i = 1; i < path.length; i++) {
        distance += calculateDistance(path[i - 1], path[i]);
    }

    return distance;
}

/**
 * Format distance for display
 */
export function formatDistance(meters: number): string {
    if (meters < 1000) {
        return `${Math.round(meters)}m`;
    }
    return `${(meters / 1000).toFixed(1)}km`;
}

/**
 * Find nearest uncovered micro-zones from a given point
 */
export function findNearestUncovered(
    currentPosition: [number, number],
    microzones: MicroZone[],
    limit: number = 5
): MicroZone[] {
    const uncovered = microzones.filter(
        (z) => z.status !== MICROZONE_STATUS.COMPLETE
    );

    // Calculate distance to center of each zone
    const withDistance = uncovered.map((zone) => {
        const center = getZoneCenter(zone.polygon);
        return {
            zone,
            distance: calculateDistance(currentPosition, center),
        };
    });

    // Sort by distance and return top N
    withDistance.sort((a, b) => a.distance - b.distance);
    return withDistance.slice(0, limit).map((item) => item.zone);
}

/**
 * Get center point of a zone
 */
function getZoneCenter(polygon: [number, number][]): [number, number] {
    const sumLat = polygon.reduce((sum, p) => sum + p[0], 0);
    const sumLng = polygon.reduce((sum, p) => sum + p[1], 0);
    return [sumLat / polygon.length, sumLng / polygon.length];
}
