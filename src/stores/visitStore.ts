import { create } from 'zustand';
import type { Visit, VisitType, VisitStatus } from '../types';
import { db, toAppVisit, toDBVisit } from '../db/database';
import { v4 as uuidv4 } from 'uuid';

interface VisitState {
    visits: Visit[];
    isLoading: boolean;

    // Actions
    loadVisits: (territoryId: string) => Promise<void>;
    addVisit: (visit: Omit<Visit, 'id' | 'timestamp'>) => Promise<Visit>;
    updateVisit: (id: string, updates: Partial<Visit>) => Promise<void>;
    deleteVisit: (id: string) => Promise<void>;
    getVisitsByStatus: (status: VisitStatus) => Visit[];
    getVisitsByType: (type: VisitType) => Visit[];
    getTodayVisits: () => Visit[];
}

export const useVisitStore = create<VisitState>()((set, get) => ({
    visits: [],
    isLoading: false,

    loadVisits: async (territoryId) => {
        set({ isLoading: true });
        try {
            const dbVisits = await db.visits
                .where('territoryId')
                .equals(territoryId)
                .toArray();
            const visits = dbVisits.map(toAppVisit);
            set({ visits, isLoading: false });
        } catch (error) {
            console.error('Failed to load visits:', error);
            set({ isLoading: false });
        }
    },

    addVisit: async (visitData) => {
        const visit: Visit = {
            ...visitData,
            id: uuidv4(),
            timestamp: new Date(),
        };

        await db.visits.add(toDBVisit(visit));

        set((state) => ({
            visits: [...state.visits, visit],
        }));

        // Update microzone visit count if applicable
        if (visit.microzoneId) {
            const microzone = await db.microzones.get(visit.microzoneId);
            if (microzone) {
                await db.microzones.update(visit.microzoneId, {
                    visitCount: microzone.visitCount + 1,
                    lastVisited: Date.now(),
                    status: microzone.visitCount >= 2 ? 2 : 1, // Complete if 3+ visits
                });
            }
        }

        return visit;
    },

    updateVisit: async (id, updates) => {
        await db.visits.update(id, {
            ...updates,
            timestamp: updates.timestamp?.getTime(),
        });

        set((state) => ({
            visits: state.visits.map((v) =>
                v.id === id ? { ...v, ...updates } : v
            ),
        }));
    },

    deleteVisit: async (id) => {
        await db.visits.delete(id);
        set((state) => ({
            visits: state.visits.filter((v) => v.id !== id),
        }));
    },

    getVisitsByStatus: (status) => {
        return get().visits.filter((v) => v.status === status);
    },

    getVisitsByType: (type) => {
        return get().visits.filter((v) => v.type === type);
    },

    getTodayVisits: () => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return get().visits.filter((v) => v.timestamp >= today);
    },
}));
