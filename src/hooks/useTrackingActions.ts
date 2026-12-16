import * as Location from 'expo-location';
import {useMutation} from '@tanstack/react-query';
import {useIntl} from 'react-intl';
import {
  useTrackState,
  useTrackStoreActions,
} from '../contexts/TrackStoreContext.tsx';
import {useIsTracking, useInvalidateTrackingStatus} from './useIsTracking.ts';
import {LOCATION_TASK_NAME} from '../sharedTypes/location.ts';
import * as Sentry from '@sentry/react-native';
import {useNonReactiveLocationState} from '../contexts/LocationContext';
import {
  dismissTrackingNotification,
  showIOSTrackingNotification,
  trackingNotificationMessages,
} from '../lib/trackingNotification';

export function useTrackingActions() {
  const {setTrackingSince, addNewLocations, clearCurrentTrack} =
    useTrackStoreActions();
  const trackingSince = useTrackState(store => store.trackingSince);
  const {formatMessage} = useIntl();
  const isTracking = useIsTracking();
  const invalidateTrackingStatus = useInvalidateTrackingStatus();
  const {getNonReactiveLocation} = useNonReactiveLocationState();

  const startTracking = useMutation({
    mutationFn: () => {
      if (isTracking) {
        console.warn('Start tracking attempt while tracking already enabled');
        return Promise.resolve();
      }
      return Location.startLocationUpdatesAsync(LOCATION_TASK_NAME, {
        accuracy: Location.Accuracy.Highest,
        activityType: Location.LocationActivityType.Fitness,
        distanceInterval: 1,
        // Android only: it requires this notification and keeps it up for as long as the
        // foreground service runs. iOS has no foreground service, so its notification is
        // posted by showIOSTrackingNotification below. Android shows only a title and one
        // line, so it gets the iOS title and subtitle without the longer description.
        foregroundService: {
          notificationTitle: formatMessage(trackingNotificationMessages.title),
          notificationBody: formatMessage(
            trackingNotificationMessages.subtitle,
          ),
          killServiceOnDestroy: false,
        },
      });
    },
    onSuccess: () => {
      if (isTracking) return; // guard above skipped the native call; nothing started
      // Only stamp a fresh start time when none is set. If trackingSince is
      // already set, this call is resuming a track whose native task died
      // in the background (e.g. the OS killed it) rather than the user
      // starting a new one, so the original start time must be preserved
      // for the timer/distance to stay continuous.
      if (trackingSince === null) {
        setTrackingSince(new Date());
      }
      showIOSTrackingNotification(formatMessage).catch(err =>
        Sentry.captureException(err),
      );
    },
    onSettled: () => {
      // Re-reads native state rather than assuming the call above succeeded,
      // so isTracking always reflects whether recording is actually running.
      // Must be returned, not just called: per the TanStack Query docs
      // (https://tanstack.com/query/latest/docs/framework/react/guides/mutations,
      // "Mutation Side Effects"), a promise returned from a useMutation-level
      // callback is awaited before the next callback runs, and useMutation-level
      // callbacks run before any passed to .mutate(). So returning it here
      // guarantees this refetch -- and thus a fresh isTracking -- completes
      // before mutate.isPending flips back to false and before any onSettled
      // passed to .mutate() runs (e.g. useResumeTrackingOnForeground's),
      // ruling out a race where a caller sees isPending: false while isTracking
      // is still stale.
      return invalidateTrackingStatus();
    },
  });

  /**
   * Stops location tracking and finalizes the track.
   * Adds the current location to the track if it's new.
   * Should be called only after confirming tracking should end.
   */
  const endTracking = useMutation({
    mutationFn: () => Location.stopLocationUpdatesAsync(LOCATION_TASK_NAME),
    onSettled: () => {
      const currentLocation = getNonReactiveLocation();
      dismissTrackingNotification().catch(err => Sentry.captureException(err));

      if (currentLocation?.coords) {
        const {latitude, longitude, accuracy} = currentLocation.coords;

        if (typeof accuracy === 'number' && accuracy <= 3) {
          addNewLocations([
            {
              latitude,
              longitude,
              timestamp: currentLocation.timestamp,
            },
          ]);
        }
      }

      setTrackingSince(null);
      // Returned, not just called -- see the comment on startTracking's
      // onSettled for why.
      return invalidateTrackingStatus();
    },
  });

  const cancelTracking = useMutation({
    mutationFn: () => Location.stopLocationUpdatesAsync(LOCATION_TASK_NAME),
    onSettled: () => {
      dismissTrackingNotification().catch(err => Sentry.captureException(err));
      clearCurrentTrack();
      // Returned, not just called -- see the comment on startTracking's
      // onSettled for why.
      return invalidateTrackingStatus();
    },
  });

  return {
    startTracking,
    endTracking,
    cancelTracking,
  };
}
