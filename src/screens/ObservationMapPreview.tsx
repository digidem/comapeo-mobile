import {StyleSheet, View} from 'react-native';
import {Camera, Map, Marker} from '@maplibre/maplibre-react-native';
import {defineMessages, useIntl} from 'react-intl';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import {NativeNavigationComponent} from '../sharedTypes/navigation';
import {useObservationWithPreset} from '../hooks/useObservationWithPreset';
import {useMapStyleJsonUrl} from '../hooks/server/maps';
import {useBottomPaddingWithSafeArea} from '../hooks/useBottomPaddingWithSafeArea';
import {PresetCircleIcon} from '../sharedComponents/icons/PresetIcon';
import {SecondaryButton} from '../sharedComponents/Buttons';
import {DARK_GREY, WHITE} from '../lib/styles';
import {OBSERVATION_MAP_ZOOM} from '../constants';
import {assert} from '../lib/assert';

const m = defineMessages({
  navTitle: {
    id: 'screens.ObservationMapPreview.navTitle',
    defaultMessage: 'Map Preview',
  },
  goToMap: {
    id: 'screens.ObservationMapPreview.goToMap',
    defaultMessage: 'Go to Map',
    description: 'Button that opens the main map centered on this observation',
  },
});

export const ObservationMapPreview: NativeNavigationComponent<
  'ObservationMapPreview'
> = ({route, navigation}) => {
  const {observationId} = route.params;
  const {observation, preset} = useObservationWithPreset(observationId);
  const {data: styleUrl} = useMapStyleJsonUrl();
  const paddingBottom = useBottomPaddingWithSafeArea();
  const {formatMessage: t} = useIntl();
  const {lat, lon} = observation;
  assert(
    lat !== undefined && lon !== undefined,
    'Map preview opened for an observation without a location',
  );
  const pinColor = preset?.color ?? DARK_GREY;

  return (
    <View style={styles.container}>
      <Map
        style={styles.container}
        touchZoom={false}
        doubleTapHoldZoom={false}
        doubleTapZoom={false}
        dragPan={false}
        touchRotate={false}
        touchPitch={false}
        compass={false}
        logo={false}
        mapStyle={styleUrl}>
        <Camera center={[lon, lat]} zoom={OBSERVATION_MAP_ZOOM} />
        <Marker id="observation" anchor="bottom" lngLat={[lon, lat]}>
          <View style={styles.pin}>
            <PresetCircleIcon
              size="medium"
              iconId={preset?.iconRef?.docId}
              color={preset?.color}
            />
            <View style={[styles.pinPoint, {borderTopColor: pinColor}]} />
            <View style={[styles.pinDot, {backgroundColor: pinColor}]} />
          </View>
        </Marker>
      </Map>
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
              params: {focus: {center: [lon, lat]}},
            });
          }}
        />
      </View>
    </View>
  );
};

ObservationMapPreview.navTitle = m.navTitle;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  pin: {
    alignItems: 'center',
  },
  pinPoint: {
    width: 0,
    height: 0,
    marginTop: -4,
    borderLeftWidth: 10,
    borderRightWidth: 10,
    borderTopWidth: 14,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  pinDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: WHITE,
  },
  buttonContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
  },
});
