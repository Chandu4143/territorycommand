import { create } from 'zustand';
import type { WorkSession, UserLocation } from '../types';
import { db, toAppWorkSession, toDBWorkSession } from '../db/database';
import { v4 as uuidv4 } from 'uuid';

interface SessionState {
    activeSession: WorkSession | null;
    currentLocation: UserLocation | null;
    pathHistory: [number, number][];
    isTracking: boolean;
    watchId: number | null;

    // Actions
    startSession: (territoryId: string) => Promise<WorkSession>;
    endSession: () => Promise<void>;
    updateLocation: (location: UserLocation) => void;
    addPathPoint: (lat: number, lng: number) => Promise<void>;
    loadActiveSession: () => Promise<void>;
}

export const useSessionStore = create<SessionState>()((set, get) => ({
    activeSession: null,
    currentLocation: null,
    pathHistory: [],
    isTracking: false,
    watchId: null,

    startSession: async (territoryId) => {
        const session: WorkSession = {
            id: uuidv4(),
            territoryId,
            startTime: new Date(),
            path: [],
            isActive: true,
        };

        await db.workSessions.add(toDBWorkSession(session));

        set({
            activeSession: session,
            pathHistory: [],
            isTracking: true,
        });

        return session;
    },

    endSession: async () => {
        const { activeSession, pathHistory } = get();
        if (!activeSession) return;

        const endTime = new Date();
        await db.workSessions.update(activeSession.id, {
            endTime: endTime.getTime(),
            isActive: 0,
            path: pathHistory,
        });

        set({
            activeSession: null,
            isTracking: false,
            pathHistory: [],
        });
    },

    updateLocation: (location) => {
        set({ currentLocation: location });
    },

    addPathPoint: async (lat, lng) => {
        const { activeSession, pathHistory } = get();
        if (!activeSession) return;

        const newPath = [...pathHistory, [lat, lng] as [number, number]];
        set({ pathHistory: newPath });

        // Update session in DB every 10 points to reduce writes
        if (newPath.length % 10 === 0) {
            await db.workSessions.update(activeSession.id, {
                path: newPath,
            });
        }
    },

    loadActiveSession: async () => {
        const activeSessions = await db.workSessions
            .where('isActive')
            .equals(1)
            .toArray();

        if (activeSessions.length > 0) {
            const session = toAppWorkSession(activeSessions[0]);
            set({
                activeSession: session,
                pathHistory: session.path,
                isTracking: true,
            });
        }
    },
}));
