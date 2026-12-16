import {useQueryClient, useSuspenseQuery} from '@tanstack/react-query';
import * as Location from 'expo-location';

import {LOCATION_TASK_NAME} from '../sharedTypes/location';

const TRACKING_STATUS_QUERY_KEY = ['tracking-status'] as const;

// Reads whether a track is being recorded from the native location task
// registration rather than from a stored flag, so it can't drift from what the
// OS (and its foreground-service notification) actually reports.
export function useIsTracking() {
  const {data: isTracking} = useSuspenseQuery({
    queryKey: TRACKING_STATUS_QUERY_KEY,
    queryFn: readTrackingStatus,
  });
  return isTracking;
}

export function useInvalidateTrackingStatus() {
  const queryClient = useQueryClient();
  return () =>
    queryClient.invalidateQueries({queryKey: TRACKING_STATUS_QUERY_KEY});
}

export function readTrackingStatus() {
  return Location.hasStartedLocationUpdatesAsync(LOCATION_TASK_NAME);
}
