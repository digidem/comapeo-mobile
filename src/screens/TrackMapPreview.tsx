import {StyleSheet, View} from 'react-native';
import {defineMessages, useIntl} from 'react-intl';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import {NativeNavigationComponent} from '../sharedTypes/navigation';
import {useTrackQuery} from '../hooks/server/track';
import {useObservations} from '../hooks/server/observations';
import {useBottomPaddingWithSafeArea} from '../hooks/useBottomPaddingWithSafeArea';
import {getLocationHistoryFromTrack} from '../utils/trackMetrics';
import {MapPreview, getAdjustedBounds} from './Track/MapPreview';
import {SecondaryButton} from '../sharedComponents/Buttons';

const m = defineMessages({
  navTitle: {
    id: 'screens.TrackMapPreview.navTitle',
    defaultMessage: 'Map Preview',
  },
  goToMap: {
    id: 'screens.TrackMapPreview.goToMap',
    defaultMessage: 'Go to Map',
    description: 'Button that opens the main map showing this whole track',
  },
});

export const TrackMapPreview: NativeNavigationComponent<'TrackMapPreview'> = ({
  route,
  navigation,
}) => {
  const {trackId} = route.params;
  const {data: track} = useTrackQuery(trackId);
  const {data: observations} = useObservations();
  const trackObservations = observations.filter(observation =>
    track.observationRefs.some(ref => ref.docId === observation.docId),
  );
  const locationHistory = getLocationHistoryFromTrack(track);
  const paddingBottom = useBottomPaddingWithSafeArea();
  const {formatMessage: t} = useIntl();

  return (
    <View style={styles.container}>
      <MapPreview
        locationHistory={locationHistory}
        observations={trackObservations}
      />
      <View
        pointerEvents="box-none"
        style={[styles.buttonContainer, {paddingBottom}]}>
        <SecondaryButton
          fullSize
          text={t(m.goToMap)}
          renderIcon={({color, size}) => (
            <MaterialIcons name="map" size={size} color={color} />
          )}
          onPress={() => {
            navigation.popTo('Home', {
              screen: 'Map',
              params: {focus: {bounds: getAdjustedBounds(locationHistory)}},
            });
          }}
        />
      </View>
    </View>
  );
};

TrackMapPreview.navTitle = m.navTitle;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  buttonContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
  },
});
