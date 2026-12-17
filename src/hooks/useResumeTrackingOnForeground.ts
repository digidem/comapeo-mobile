import {useEffect, useRef} from 'react';
import * as Sentry from '@sentry/react-native';

import {useTrackState} from '../contexts/TrackStoreContext';
import {useIsTracking} from './useIsTracking';
import {useTrackingActions} from './useTrackingActions';

/**
 * trackingSince is only cleared once the user explicitly ends or cancels
 * tracking (see useTrackingActions). If it's still set while isTracking
 * (derived from native state) is false, the native task died in the
 * background -- e.g. the OS killed it -- without the user stopping it, so
 * this restarts it rather than leaving the track silently abandoned.
 *
 * Runs outside any screen (mounted in AppNavigator, above
 * NavigationContainer), so there's no navigation to route a failure to --
 * errors are only logged to Sentry.
 */
export function useResumeTrackingOnForeground() {
  const trackingSince = useTrackState(store => store.trackingSince);
  const isTracking = useIsTracking();
  const {startTracking} = useTrackingActions();
  // Guards against starting a second native call while one is already in
  // flight -- startTracking is a new reference on every render, so the
  // effect below can re-run before the first call settles even though
  // trackingSince/isTracking haven't actually changed.
  const resuming = useRef(false);

  useEffect(() => {
    if (trackingSince === null || isTracking || resuming.current) return;

    resuming.current = true;
    startTracking.mutate(undefined, {
      onError: err => Sentry.captureException(err),
      onSettled: () => {
        resuming.current = false;
      },
    });
  }, [trackingSince, isTracking, startTracking]);
}
