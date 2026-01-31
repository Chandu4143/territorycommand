import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Territory, MicroZone, StreetSegment } from '../types';
import { db, toAppTerritory, toDBTerritory, toAppMicroZone, toDBMicroZone } from '../db/database';
import { v4 as uuidv4 } from 'uuid';
import { generateMicroZones } from '../utils/microzones';

interface TerritoryState {
    territories: Territory[];
    activeTerritoryId: string | null;
    microzones: MicroZone[];
    streets: StreetSegment[];
    isLoading: boolean;
    isDrawing: boolean;

    // Actions
    loadTerritories: () => Promise<void>;
    setActiveTerritory: (id: string | null) => void;
    createTerritory: (name: string, polygon: [number, number][]) => Promise<Territory>;
    deleteTerritory: (id: string) => Promise<void>;
    setIsDrawing: (drawing: boolean) => void;
    loadMicroZones: (territoryId: string) => Promise<void>;
    loadStreets: (territoryId: string) => Promise<void>;
    updateMicroZoneStatus: (id: string, status: number) => Promise<void>;
    regenerateGrid: (territoryId: string) => Promise<void>;
    updateStreetStatus: (id: string, isCovered: boolean) => Promise<void>;
}

export const useTerritoryStore = create<TerritoryState>()(
    persist(
        (set, get) => ({
            territories: [],
            activeTerritoryId: null,
            microzones: [],
            streets: [],
            isLoading: false,
            isDrawing: false,

            loadTerritories: async () => {
                set({ isLoading: true });
                try {
                    const dbTerritories = await db.territories.toArray();
                    const territories = dbTerritories.map(toAppTerritory);
                    set({ territories, isLoading: false });
                } catch (error) {
                    console.error('Failed to load territories:', error);
                    set({ isLoading: false });
                }
            },

            setActiveTerritory: (id) => {
                set({ activeTerritoryId: id, streets: [], microzones: [] });
                if (id) {
                    get().loadMicroZones(id);
                    get().loadStreets(id);
                }
            },

            createTerritory: async (name, polygon) => {
                const now = new Date();
                const territory: Territory = {
                    id: uuidv4(),
                    name,
                    polygon,
                    createdAt: now,
                    updatedAt: now,
                    meta: { source: 'drawn' },
                };

                await db.territories.add(toDBTerritory(territory));

                // Generate microzones for this territory
                const microzones = generateMicroZones(territory.id, polygon);
                for (const zone of microzones) {
                    await db.microzones.add(toDBMicroZone(zone));
                }

                // Fetch streets
                const streets = await fetchStreetsFromOverpass(territory.id, polygon);
                if (streets.length > 0) {
                    await db.streetSegments.bulkAdd(streets);
                }

                set((state) => ({
                    territories: [...state.territories, territory],
                    activeTerritoryId: territory.id,
                    microzones,
                    streets,
                }));

                return territory;
            },

            deleteTerritory: async (id) => {
                await db.territories.delete(id);
                await db.microzones.where('territoryId').equals(id).delete();
                await db.visits.where('territoryId').equals(id).delete();
                await db.streetSegments.where('territoryId').equals(id).delete();

                set((state) => ({
                    territories: state.territories.filter((t) => t.id !== id),
                    activeTerritoryId: state.activeTerritoryId === id ? null : state.activeTerritoryId,
                    microzones: state.activeTerritoryId === id ? [] : state.microzones,
                    streets: state.activeTerritoryId === id ? [] : state.streets,
                }));
            },

            setIsDrawing: (drawing) => set({ isDrawing: drawing }),

            loadMicroZones: async (territoryId) => {
                const dbMicrozones = await db.microzones
                    .where('territoryId')
                    .equals(territoryId)
                    .toArray();
                const microzones = dbMicrozones.map(toAppMicroZone);
                set({ microzones });
            },

            loadStreets: async (territoryId) => {
                let dbStreets = await db.streetSegments
                    .where('territoryId')
                    .equals(territoryId)
                    .toArray();
                
                if (dbStreets.length === 0) {
                    const territory = get().territories.find(t => t.id === territoryId);
                    if (territory) {
                        try {
                            const fetched = await fetchStreetsFromOverpass(territoryId, territory.polygon);
                            await db.streetSegments.bulkAdd(fetched);
                            dbStreets = fetched;
                        } catch (err) {
                            console.error('Street fetch failed:', err);
                        }
                    }
                }
                set({ streets: dbStreets });
            },

            updateMicroZoneStatus: async (id, status) => {
                await db.microzones.update(id, { status, lastVisited: Date.now() });
                set((state) => ({
                    microzones: state.microzones.map((z) =>
                        z.id === id ? { ...z, status, lastVisited: new Date() } : z
                    ),
                }));
            },

            regenerateGrid: async (territoryId) => {
                const territory = get().territories.find((t) => t.id === territoryId);
                if (!territory) return;

                set({ isLoading: true });

                // Delete existing microzones
                await db.microzones.where('territoryId').equals(territoryId).delete();

                // Generate new hexagonal ones
                const microzones = generateMicroZones(territoryId, territory.polygon);
                for (const zone of microzones) {
                    await db.microzones.add(toDBMicroZone(zone));
                }

                // Also clear/refetch streets
                await db.streetSegments.where('territoryId').equals(territoryId).delete();
                const streets = await fetchStreetsFromOverpass(territoryId, territory.polygon);
                if (streets.length > 0) {
                    await db.streetSegments.bulkAdd(streets);
                }

                set({
                    microzones,
                    streets,
                    isLoading: false,
                });
            },

            updateStreetStatus: async (id, isCovered) => {
                await db.streetSegments.update(id, { isCovered });
                set((state) => ({
                    streets: state.streets.map((s) => (s.id === id ? { ...s, isCovered } : s)),
                }));
            },
        }),
        {
            name: 'territory-storage',
            partialize: (state) => ({ activeTerritoryId: state.activeTerritoryId }),
        }
    )
);

/**
 * Fetch street data from Overpass API
 */
async function fetchStreetsFromOverpass(territoryId: string, polygon: [number, number][]): Promise<StreetSegment[]> {
    const lats = polygon.map(p => p[0]);
    const lngs = polygon.map(p => p[1]);
    const bbox = `${Math.min(...lats)},${Math.min(...lngs)},${Math.max(...lats)},${Math.max(...lngs)}`;
    
    const query = `
        [out:json][timeout:25];
        way["highway"~"residential|tertiary|unclassified|living_street"](${bbox});
        out body;
        >;
        out skel qt;
    `;

    try {
        const response = await fetch(`https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`);
        const data = await response.json();

        const nodes = new Map<number, [number, number]>();
        data.elements.filter((e: any) => e.type === 'node').forEach((n: any) => {
            nodes.set(n.id, [n.lat, n.lon]);
        });

        const segments: StreetSegment[] = [];
        data.elements.filter((e: any) => e.type === 'way').forEach((w: any) => {
            const points = w.nodes.map((nid: number) => nodes.get(nid)).filter(Boolean);
            if (points.length > 1) {
                segments.push({
                    id: `street-${w.id}`,
                    territoryId,
                    name: w.tags?.name,
                    points,
                    isCovered: false
                });
            }
        });

        return segments;
    } catch (err) {
        console.error('Overpass API error:', err);
        return [];
    }
}
