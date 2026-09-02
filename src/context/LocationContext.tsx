import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { UserSelectedLocation, LocationItem } from '../types/location';
import { dbService } from '../services/dbService';
import { analyticsService } from '../services/analyticsService';

const LOCATION_STORAGE_KEY = 'ahh_selected_location';

interface LocationContextType {
  selectedLocation: UserSelectedLocation;
  setLocation: (loc: UserSelectedLocation) => void;
  isPickerOpen: boolean;
  openPicker: () => void;
  closePicker: () => void;
  activeLocations: LocationItem[];
  detectGpsLocation: () => Promise<{ success: boolean; message: string }>;
  isDetectingGps: boolean;
}

export const ALL_COASTAL_LOCATION: UserSelectedLocation = {
  district: 'ALL',
  taluk: 'ALL',
  locality: 'All Coastal Karnataka',
  is_all: true,
};

const DEFAULT_LOCATION: UserSelectedLocation = ALL_COASTAL_LOCATION;

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export const LocationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedLocation, setSelectedLocationState] = useState<UserSelectedLocation>(() => {
    try {
      const stored = localStorage.getItem(LOCATION_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed) return parsed;
      }
    } catch {
      // fallback
    }
    return DEFAULT_LOCATION;
  });

  const [isPickerOpen, setIsPickerOpen] = useState<boolean>(false);
  const [isDetectingGps, setIsDetectingGps] = useState<boolean>(false);
  const [activeLocations, setActiveLocations] = useState<LocationItem[]>(() => {
    return dbService.getActiveLocations();
  });

  useEffect(() => {
    setActiveLocations(dbService.getActiveLocations());
  }, []);

  const setLocation = useCallback((loc: UserSelectedLocation) => {
    setSelectedLocationState(loc);
    localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(loc));
    analyticsService.trackLocationSelected(loc.taluk || 'Unknown', loc.locality);
  }, []);

  const openPicker = useCallback(() => setIsPickerOpen(true), []);
  const closePicker = useCallback(() => setIsPickerOpen(false), []);

  const detectGpsLocation = useCallback(async (): Promise<{ success: boolean; message: string }> => {
    if (!('geolocation' in navigator)) {
      return { success: false, message: 'Geolocation is not supported by your browser.' };
    }

    setIsDetectingGps(true);

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setIsDetectingGps(false);

          // Find closest active location in Dakshina Kannada or Udupi
          const locs = dbService.getActiveLocations();
          let closestLoc: LocationItem | null = null;
          let minDistance = Infinity;

          for (const loc of locs) {
            const dLat = (loc.latitude - latitude) * (Math.PI / 180);
            const dLon = (loc.longitude - longitude) * (Math.PI / 180);
            const a =
              Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(latitude * (Math.PI / 180)) *
                Math.cos(loc.latitude * (Math.PI / 180)) *
                Math.sin(dLon / 2) *
                Math.sin(dLon / 2);
            const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
            const distance = 6371 * c; // Earth radius in km

            if (distance < minDistance) {
              minDistance = distance;
              closestLoc = loc;
            }
          }

          if (closestLoc && minDistance <= 55) {
            const matched: UserSelectedLocation = {
              district: closestLoc.district,
              taluk: closestLoc.taluk,
              locality: closestLoc.locality,
              pincode: closestLoc.pincode,
              latitude,
              longitude,
              is_gps: true,
            };
            setLocation(matched);
            resolve({
              success: true,
              message: `Matched location near ${closestLoc.locality}, ${closestLoc.taluk} (${minDistance.toFixed(1)} km away)`,
            });
          } else {
            // Location is outside Dakshina Kannada and Udupi
            resolve({
              success: false,
              message: 'You are outside Dakshina Kannada and Udupi. Please select a location from the list of towns and taluks.',
            });
          }
        },
        (error) => {
          setIsDetectingGps(false);
          let msg = 'Unable to retrieve GPS location.';
          if (error.code === error.PERMISSION_DENIED) {
            msg = 'Location permission was denied. Please select your town from the list.';
          } else if (error.code === error.POSITION_UNAVAILABLE) {
            msg = 'Location position is currently unavailable. Please select from the list.';
          }
          resolve({ success: false, message: msg });
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
      );
    });
  }, [setLocation]);

  return (
    <LocationContext.Provider
      value={{
        selectedLocation,
        setLocation,
        isPickerOpen,
        openPicker,
        closePicker,
        activeLocations,
        detectGpsLocation,
        isDetectingGps,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
};

export const useLocation = (): LocationContextType => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
};
