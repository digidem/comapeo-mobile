import * as Location from 'expo-location';
import {useMutation} from '@tanstack/react-query';
import {useIntl} from 'react-intl';
import {useTrackStoreActions} from '../contexts/TrackStoreContext.tsx';
import {useIsTracking, useInvalidateTrackingStatus} from './useIsTracking.ts';
import {LOCATION_TASK_NAME} from '../sharedTypes/location.ts';
import {useNavigation} from '@react-navigation/native';
import * as Sentry from '@sentry/react-native';
import {useNonReactiveLocationState} from '../contexts/LocationContext';
import {toError} from '../utils/errors';
import {
  dismissTrackingNotification,
  showIOSTrackingNotification,
  trackingNotificationMessages,
} from '../lib/trackingNotification';

export function useTrackingActions() {
  const {setTrackingSince, addNewLocations, clearCurrentTrack} =
    useTrackStoreActions();
  const {formatMessage} = useIntl();
  const navigation = useNavigation();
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
      setTrackingSince(new Date());
      showIOSTrackingNotification(formatMessage).catch(err =>
        Sentry.captureException(err),
      );
    },
    onError: err => {
      Sentry.captureException(err);
      // @ts-expect-error - this is a typing issue, we are using the non-strongly typed hook as this can technically be used in any screen. But regardless of the screen, we want to show the error bottom sheet.
      navigation.navigate('ErrorBottomSheet', {
        error: toError(err, 'Tracking failed'),
      });
    },
    onSettled: () => {
      // Re-reads native state rather than assuming the call above succeeded,
      // so isTracking always reflects whether recording is actually running.
      invalidateTrackingStatus();
    },
  });

  /**
   * Stops location tracking and finalizes the track.
   * Adds the current location to the track if it's new.
   * Should be called only after confirming tracking should end.
   */
  const endTracking = useMutation({
    mutationFn: () => Location.stopLocationUpdatesAsync(LOCATION_TASK_NAME),
    onError: err => {
      Sentry.captureException(err);
      // @ts-expect-error - this is a typing issue, we are using the non-strongly typed hook as this can technically be used in any screen. But regardless of the screen, we want to show the error bottom sheet.
      navigation.navigate('ErrorBottomSheet', {
        error: toError(err, 'Tracking failed'),
      });
    },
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
      invalidateTrackingStatus();
    },
  });

  const cancelTracking = useMutation({
    mutationFn: () => Location.stopLocationUpdatesAsync(LOCATION_TASK_NAME),
    onError: err => {
      Sentry.captureException(err);
      // @ts-expect-error - this is a typing issue, we are using the non-strongly typed hook as this can technically be used in any screen. But regardless of the screen, we want to show the error bottom sheet.
      navigation.navigate('ErrorBottomSheet', {
        error: toError(err, 'Tracking failed'),
      });
    },
    onSettled: () => {
      dismissTrackingNotification().catch(err => Sentry.captureException(err));
      clearCurrentTrack();
      invalidateTrackingStatus();
    },
  });

  return {
    startTracking,
    endTracking,
    cancelTracking,
  };
}
