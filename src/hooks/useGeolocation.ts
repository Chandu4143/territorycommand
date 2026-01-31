import { useState, useEffect, useCallback } from 'react';
import type { UserLocation } from '../types';

interface UseGeolocationOptions {
    enableHighAccuracy?: boolean;
    maximumAge?: number;
    timeout?: number;
    intervalMs?: number;
}

interface UseGeolocationReturn {
    location: UserLocation | null;
    error: string | null;
    isWatching: boolean;
    startWatching: () => void;
    stopWatching: () => void;
    getCurrentPosition: () => Promise<UserLocation | null>;
}

export function useGeolocation(
    options: UseGeolocationOptions = {}
): UseGeolocationReturn {
    const {
        enableHighAccuracy = true,
        maximumAge = 10000,
        timeout = 10000,
        intervalMs = 5000,
    } = options;

    const [location, setLocation] = useState<UserLocation | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isWatching, setIsWatching] = useState(false);
    const [watchId, setWatchId] = useState<number | null>(null);

    const updateLocation = useCallback((position: GeolocationPosition) => {
        setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            accuracy: position.coords.accuracy,
            timestamp: new Date(position.timestamp),
            heading: position.coords.heading ?? undefined,
            speed: position.coords.speed ?? undefined,
        });
        setError(null);
    }, []);

    const handleError = useCallback((err: GeolocationPositionError) => {
        let errorMessage = 'Unknown error';
        switch (err.code) {
            case err.PERMISSION_DENIED:
                errorMessage = 'Location permission denied';
                break;
            case err.POSITION_UNAVAILABLE:
                errorMessage = 'Location unavailable';
                break;
            case err.TIMEOUT:
                errorMessage = 'Location request timed out';
                break;
        }
        setError(errorMessage);
    }, []);

    const getCurrentPosition = useCallback(async (): Promise<UserLocation | null> => {
        if (!navigator.geolocation) {
            setError('Geolocation not supported');
            return null;
        }

        return new Promise((resolve) => {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const loc: UserLocation = {
                        lat: position.coords.latitude,
                        lng: position.coords.longitude,
                        accuracy: position.coords.accuracy,
                        timestamp: new Date(position.timestamp),
                        heading: position.coords.heading ?? undefined,
                        speed: position.coords.speed ?? undefined,
                    };
                    setLocation(loc);
                    setError(null);
                    resolve(loc);
                },
                (err) => {
                    handleError(err);
                    resolve(null);
                },
                { enableHighAccuracy, maximumAge, timeout }
            );
        });
    }, [enableHighAccuracy, maximumAge, timeout, handleError]);

    const startWatching = useCallback(() => {
        if (!navigator.geolocation) {
            setError('Geolocation not supported');
            return;
        }

        // Get initial position
        getCurrentPosition();

        // Start watching
        const id = navigator.geolocation.watchPosition(
            updateLocation,
            handleError,
            { enableHighAccuracy, maximumAge: intervalMs, timeout }
        );

        setWatchId(id);
        setIsWatching(true);
    }, [enableHighAccuracy, intervalMs, timeout, updateLocation, handleError, getCurrentPosition]);

    const stopWatching = useCallback(() => {
        if (watchId !== null) {
            navigator.geolocation.clearWatch(watchId);
            setWatchId(null);
        }
        setIsWatching(false);
    }, [watchId]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (watchId !== null) {
                navigator.geolocation.clearWatch(watchId);
            }
        };
    }, [watchId]);

    return {
        location,
        error,
        isWatching,
        startWatching,
        stopWatching,
        getCurrentPosition,
    };
}
