import {Map, Camera} from '@maplibre/maplibre-react-native';
import {View, StyleSheet, TouchableOpacity} from 'react-native';
import {WHITE, DARK_ORANGE} from '../../lib/styles';
import {FormattedCoords} from '../../sharedComponents/FormattedData';
import {useMapStyleJsonUrl} from '../../hooks/server/maps';
import {useNavigationFromRoot} from '../../hooks/useNavigationWithTypes';
import MapPin from '../../images/MapPin.svg';
import {BodyText} from '../../sharedComponents/Text/BodyText';
import {useCoordinateFormat} from '../../contexts/CoordinateFormatStoreContext';
import {useUnitSystem} from '../../contexts/UnitSystemStoreContext';
import {metersOrConversion} from '../../lib/unitConversion';

const MAP_HEIGHT = 175;

type MapProps = {
  lon: number;
  lat: number;
  observationId: string;
  accuracy?: number;
  color?: string;
};

export const InsetMapView = ({
  lon,
  lat,
  observationId,
  accuracy,
  color,
}: MapProps) => {
  const coordinateFormat = useCoordinateFormat();
  const unitSystem = useUnitSystem();
  const {data: styleUrl} = useMapStyleJsonUrl();
  const {navigate} = useNavigationFromRoot();
  let accuracyItem = '';
  if (accuracy) {
    const {value, unit} = metersOrConversion(accuracy, unitSystem);
    accuracyItem = ` ± ${value.toFixed(2)} ${unit}`;
  }

  return (
    <View style={styles.container}>
      <Map
        style={StyleSheet.absoluteFill}
        touchZoom={false}
        doubleTapHoldZoom={false}
        doubleTapZoom={false}
        logo={false}
        dragPan={false}
        touchRotate={false}
        compass={false}
        touchPitch={false}
        androidView="texture"
        mapStyle={styleUrl}
        testID="OBS.inset-map">
        <Camera center={[lon, lat]} zoom={12} easing="ease" />
      </Map>
      <View style={styles.markerOverlay} pointerEvents="box-none">
        <TouchableOpacity
          testID="OBS.location-marker"
          onPress={() => navigate('ObservationMetadata', {observationId})}
          style={styles.markerContent}>
          <View style={styles.coords}>
            <MapPin style={{marginRight: 5}} />
            <BodyText variant="tinyMeta">
              <FormattedCoords format={coordinateFormat} lat={lat} lon={lon} />
              {accuracyItem}
            </BodyText>
          </View>
          <View style={styles.arrow} />
          <View style={[styles.dot, {backgroundColor: color ?? DARK_ORANGE}]} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: MAP_HEIGHT,
  },
  markerOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markerContent: {
    marginTop: -20,
  },
  coords: {
    padding: 10,
    backgroundColor: WHITE,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
  },
  arrow: {
    alignSelf: 'center',
    justifyContent: 'center',
    width: 0,
    height: 0,
    borderLeftWidth: 10,
    borderRightWidth: 10,
    borderTopWidth: 15,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: WHITE,
  },
  dot: {
    alignSelf: 'center',
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 3,
    borderColor: WHITE,
  },
});
