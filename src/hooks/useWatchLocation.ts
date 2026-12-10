import {
  Accuracy,
  LocationSubscription,
  watchPositionAsync,
} from 'expo-location';
import {useEffect} from 'react';
import {
  useLocationActions,
  useNonReactiveLocationState,
} from '../contexts/LocationContext';
import {useLocationPermissionQuery} from './useLocationPermissionTracker';
import {getCoords} from '../lib/coordinateFormat';
import CheapRuler from 'cheap-ruler';
import {useGetProviderStatus} from './useGetProviderStatus';
import {useSavedLocationActions} from '../contexts/SavedLocationContext';
import * as Sentry from '@sentry/react-native';

const MIN_MS_BETWEEN_UPDATE = 1000;
const MIN_METERS_BETWEEN_UPDATE = 5;
const WATCH_RETRY_INTERVAL_MS = 10000;

export function useWatchLocation() {
  const {
    data: {granted: locationPermissionGranted},
  } = useLocationPermissionQuery();
  const {setLocation, setThrottledMapLocation} = useLocationActions();
  const {setSavedLocation} = useSavedLocationActions();
  const {getNonReactiveLocation, getNonReactiveThrottledMapLocation} =
    useNonReactiveLocationState();

  // this is polled every 10 seconds via tanstack query
  const {data: providerStatus} = useGetProviderStatus();

  const {locationServicesEnabled} = providerStatus;

  useEffect(() => {
    let locationSubscription: LocationSubscription | null = null;
    let retryTimeoutId: ReturnType<typeof setTimeout> | null = null;
    let cancelled = false;

    if (!locationServicesEnabled || !locationPermissionGranted) {
      const lastlocation = getNonReactiveLocation();
      if (lastlocation) setSavedLocation(lastlocation);
      setLocation(undefined);
      setThrottledMapLocation(undefined);
      return;
    }

    // iOS ends the watch for good on errors such as Location Services being
    // turned off or the network dropping, and never resumes it by itself.
    // Nothing distinguishes a recoverable cause from any other on iOS, so
    // just keep retrying on a fixed interval until it works again.
    const retryAfterFailure = () => {
      if (cancelled) return;
      locationSubscription?.remove();
      locationSubscription = null;
      retryTimeoutId = setTimeout(startWatching, WATCH_RETRY_INTERVAL_MS);
    };

    const startWatching = () => {
      watchPositionAsync(
        {
          accuracy: Accuracy.BestForNavigation,
          // Don't show Google Play Services' "improve location accuracy" dialog
          // (only triggered when the network provider is off): it pushes a
          // network/Wi-Fi-based accuracy mode that's useless offline, and if the
          // user dismisses it, watching never starts. Use available providers (GPS).
          mayShowUserSettingsDialog: false,
        },
        location => {
          setLocation(location);
          setSavedLocation(location);
          const lastThrottledLocation = getNonReactiveThrottledMapLocation();
          if (!lastThrottledLocation) {
            setThrottledMapLocation(location);
            return;
          }

          const timeElapsed =
            location.timestamp - lastThrottledLocation.timestamp;

          if (timeElapsed < MIN_MS_BETWEEN_UPDATE) return;

          const coords = getCoords(location);
          const lastCoords = getCoords(lastThrottledLocation);
          const ruler = new CheapRuler(lastCoords[1], 'meters');
          const distance = ruler.distance(coords, lastCoords);

          if (distance > MIN_METERS_BETWEEN_UPDATE) {
            setThrottledMapLocation(location);
            return;
          }
        },
        err => {
          Sentry.captureException(err);
          retryAfterFailure();
        },
      ).then(subscription => {
        if (cancelled) {
          subscription.remove();
          return;
        }
        locationSubscription = subscription;
      }, retryAfterFailure);
    };

    startWatching();

    return () => {
      cancelled = true;
      if (retryTimeoutId) clearTimeout(retryTimeoutId);
      locationSubscription?.remove();
      locationSubscription = null;
    };
  }, [
    locationPermissionGranted,
    locationServicesEnabled,
    setLocation,
    setThrottledMapLocation,
    getNonReactiveLocation,
    getNonReactiveThrottledMapLocation,
    setSavedLocation,
  ]);
}
