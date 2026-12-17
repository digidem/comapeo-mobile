import {Map, Camera, Marker} from '@maplibre/maplibre-react-native';
import {View, StyleSheet} from 'react-native';
import {WHITE, DARK_ORANGE, BLUE_GREY} from '../../lib/styles';
import {FormattedCoords} from '../../sharedComponents/FormattedData';
import {useMapStyleJsonUrl} from '../../hooks/server/maps';
import MapPin from '../../images/MapPin.svg';
import {BodyText} from '../../sharedComponents/Text/BodyText';
import {useCoordinateFormat} from '../../contexts/CoordinateFormatStoreContext';
import {useUnitSystem} from '../../contexts/UnitSystemStoreContext';
import {metersOrConversion} from '../../lib/unitConversion';

const MAP_HEIGHT = 210;

type MapProps = {
  lon: number;
  lat: number;
  accuracy?: number;
  color?: string;
};

export const InsetMapView = ({lon, lat, accuracy, color}: MapProps) => {
  const coordinateFormat = useCoordinateFormat();
  const unitSystem = useUnitSystem();
  const {data: styleUrl} = useMapStyleJsonUrl();
  let accuracyItem = '';
  if (accuracy) {
    const {value, unit} = metersOrConversion(accuracy, unitSystem);
    accuracyItem = `± ${value.toFixed(2)} ${unit}`;
  }

  return (
    <View style={styles.container} pointerEvents="none">
      <Map
        style={styles.map}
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
        <Marker
          id="locationIndicator"
          anchor={'center'}
          offset={[0, -20]}
          lngLat={[lon, lat]}>
          <View style={{alignSelf: 'center'}}>
            <View style={styles.coords}>
              <MapPin />
              <BodyText variant="tinyMeta">
                <FormattedCoords
                  format={coordinateFormat}
                  lat={lat}
                  lon={lon}
                />
              </BodyText>
              {accuracyItem ? (
                <BodyText variant="tinyMeta">{accuracyItem}</BodyText>
              ) : null}
            </View>
            <View style={styles.arrow} />
            <View
              style={[styles.dot, {backgroundColor: color ?? DARK_ORANGE}]}
            />
          </View>
        </Marker>
      </Map>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: BLUE_GREY,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    overflow: 'hidden',
  },
  coords: {
    padding: 10,
    gap: 10,
    backgroundColor: WHITE,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 6,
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
  map: {
    height: MAP_HEIGHT,
  },
  dot: {
    alignSelf: 'center',
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: WHITE,
  },
});
