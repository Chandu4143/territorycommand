import Dexie, { type EntityTable } from 'dexie';
import type { Territory, MicroZone, Visit, WorkSession, PathSegment, StreetSegment } from '../types';

// Extend types for Dexie (convert Date to number for storage)
interface DBTerritory extends Omit<Territory, 'createdAt' | 'updatedAt'> {
    createdAt: number;
    updatedAt: number;
}

interface DBMicroZone extends Omit<MicroZone, 'lastVisited'> {
    lastVisited?: number;
}

interface DBVisit extends Omit<Visit, 'timestamp'> {
    timestamp: number;
}

interface DBWorkSession extends Omit<WorkSession, 'startTime' | 'endTime' | 'isActive'> {
    startTime: number;
    endTime?: number;
    isActive: number;
}

interface DBPathSegment extends Omit<PathSegment, 'timestamp'> {
    timestamp: number;
}

class TerritoryDatabase extends Dexie {
    territories!: EntityTable<DBTerritory, 'id'>;
    microzones!: EntityTable<DBMicroZone, 'id'>;
    visits!: EntityTable<DBVisit, 'id'>;
    workSessions!: EntityTable<DBWorkSession, 'id'>;
    pathSegments!: EntityTable<DBPathSegment, 'id'>;
    streetSegments!: EntityTable<StreetSegment, 'id'>;

    constructor() {
        super('TerritoryCommandDB');

        this.version(2).stores({
            territories: 'id, name, createdAt',
            microzones: 'id, territoryId, status',
            visits: 'id, territoryId, microzoneId, timestamp, type, status',
            workSessions: 'id, territoryId, startTime, isActive',
            pathSegments: 'id, workSessionId, timestamp',
            streetSegments: 'id, territoryId, isCovered',
        });
    }
}

export const db = new TerritoryDatabase();

// Helper functions to convert between DB and app types
export const toAppTerritory = (dbTerritory: DBTerritory): Territory => ({
    ...dbTerritory,
    createdAt: new Date(dbTerritory.createdAt),
    updatedAt: new Date(dbTerritory.updatedAt),
});

export const toDBTerritory = (territory: Territory): DBTerritory => ({
    ...territory,
    createdAt: territory.createdAt.getTime(),
    updatedAt: territory.updatedAt.getTime(),
});

export const toAppVisit = (dbVisit: DBVisit): Visit => ({
    ...dbVisit,
    timestamp: new Date(dbVisit.timestamp),
});

export const toDBVisit = (visit: Visit): DBVisit => ({
    ...visit,
    timestamp: visit.timestamp.getTime(),
});

export const toAppWorkSession = (dbSession: DBWorkSession): WorkSession => ({
    ...dbSession,
    startTime: new Date(dbSession.startTime),
    endTime: dbSession.endTime ? new Date(dbSession.endTime) : undefined,
    isActive: dbSession.isActive === 1,
});

export const toDBWorkSession = (session: WorkSession): DBWorkSession => ({
    ...session,
    startTime: session.startTime.getTime(),
    endTime: session.endTime?.getTime(),
    isActive: session.isActive ? 1 : 0,
});

export const toAppMicroZone = (dbZone: DBMicroZone): MicroZone => ({
    ...dbZone,
    lastVisited: dbZone.lastVisited ? new Date(dbZone.lastVisited) : undefined,
});

export const toDBMicroZone = (zone: MicroZone): DBMicroZone => ({
    ...zone,
    lastVisited: zone.lastVisited?.getTime(),
});
