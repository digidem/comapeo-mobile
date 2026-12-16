import {useTrackState} from '../contexts/TrackStoreContext';

/** Whether a track is currently being recorded. */
export function useIsTracking() {
  return useTrackState(state => state.isTracking);
}
