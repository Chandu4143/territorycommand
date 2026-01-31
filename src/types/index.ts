// Core data types for Territory Command

export interface Territory {
  id: string;
  name: string;
  polygon: [number, number][]; // [lat, lng] pairs
  createdAt: Date;
  updatedAt: Date;
  meta?: {
    pincode?: string;
    ward?: string;
    source?: 'drawn' | 'imported';
  };
}

export interface MicroZone {
  id: string;
  territoryId: string;
  polygon: [number, number][];
  status: number; // 0=Not Visited, 1=Partial, 2=Complete
  visitCount: number;
  lastVisited?: Date;
}

// MicroZone status constants
export const MICROZONE_STATUS = {
  NOT_VISITED: 0,
  PARTIAL: 1,
  COMPLETE: 2,
} as const;

export type MicroZoneStatus = typeof MICROZONE_STATUS[keyof typeof MICROZONE_STATUS];

export interface Visit {
  id: string;
  territoryId: string;
  microzoneId?: string;
  lat: number;
  lng: number;
  timestamp: Date;
  type: VisitType;
  status: VisitStatus;
  name?: string;
  notes?: string;
  voiceNoteBlob?: Blob;
  photoBlob?: Blob;
  tags: string[];
}

export type VisitType = 'shop' | 'corporate' | 'industry' | 'residence';
export type VisitStatus = 'interested' | 'not_interested' | 'followup';

export interface WorkSession {
  id: string;
  territoryId: string;
  startTime: Date;
  endTime?: Date;
  path: [number, number][]; // GPS coordinates recorded during session
  isActive: boolean;
  totalDistance?: number; // in meters
}

export interface PathSegment {
  id: string;
  workSessionId: string;
  coordinates: [number, number][];
  timestamp: Date;
  coveredPercent: number;
}

export interface UserLocation {
  lat: number;
  lng: number;
  accuracy: number;
  timestamp: Date;
  heading?: number;
  speed?: number;
}

export interface AppSettings {
  gpsInterval: number; // seconds
  highAccuracyMode: boolean;
  hapticFeedback: boolean;
  darkMode: boolean;
  coverageThreshold: number; // percentage to mark street as covered
}

export interface StreetSegment {
  id: string;
  territoryId: string;
  name?: string;
  points: [number, number][];
  isCovered: boolean;
}
