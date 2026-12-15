import {StyleSheet, View, TouchableOpacity, ScrollView} from 'react-native';
import {BLUE_GREY, DARK_GREY, NEW_DARK_GREY, WHITE} from '../../lib/styles.ts';

import TrackIcon from '../../images/Track.svg';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import {MessageDescriptor, defineMessages, useIntl} from 'react-intl';
import {useTrackQuery, useGetPresetById} from '../../hooks/server/track.ts';
import {useObservations} from '../../hooks/server/observations.ts';
import {NativeRootNavigationProps} from '../../sharedTypes/navigation';
import {MapPreview} from './MapPreview.tsx';
import {ObservationList} from './ObservationList.tsx';
import {TrackHeaderRight} from './TrackHeaderRight';
import {useCanEditOrDelete} from '../../hooks/server/useCanEditOrDelete.ts';
import {
  getLocationHistoryFromTrack,
  getTrackDurationAndDistance,
} from '../../utils/trackMetrics';
import {PresetCircleIcon} from '../../sharedComponents/icons/PresetIcon';
import {HeaderText} from '../../sharedComponents/Text/HeaderText.tsx';
import {BodyText} from '../../sharedComponents/Text/BodyText.tsx';
import {useBottomPaddingWithSafeArea} from '../../hooks/useBottomPaddingWithSafeArea.tsx';
import {FormattedObservationDate} from '../../sharedComponents/FormattedData.tsx';
import {Divider} from '../../sharedComponents/Divider.tsx';
import {millisecondsToHHMMSS} from '../../lib/millisecondsToFormattedTime.ts';
import {kmOrConversion} from '../../lib/unitConversion.ts';
import {useUnitSystem} from '../../contexts/UnitSystemStoreContext';

const m = defineMessages({
  title: {
    id: '$1screens.Track.title',
    defaultMessage: 'Track',
    description:
      'Title of track screen showing (non-editable) view of observation with map',
  },
  fallbackCategoryName: {
    id: 'screens.Track.fallbackCategoryName',
    defaultMessage: 'Track',
    description: 'Name shown for a track that has no category',
  },
  delete: {
    id: 'SharedComponents.ActionButtons.delete',
    defaultMessage: 'Delete',
    description: 'Button to delete a track',
  },
});

const MAP_HEIGHT = 210;

export const TrackScreen = ({
  route,
  navigation,
}: NativeRootNavigationProps<'Track'>) => {
  const {trackId} = route.params;
  const {formatMessage: t} = useIntl();
  const paddingBottom = useBottomPaddingWithSafeArea();
  const unitSystem = useUnitSystem();

  const {data: track} = useTrackQuery(trackId);
  const {data: observations} = useObservations();
  const trackObservations = observations
    .filter(observation =>
      track.observationRefs.some(ref => ref.docId === observation.docId),
    )
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  const canDelete = useCanEditOrDelete(track.createdBy);
  const locationHistory = getLocationHistoryFromTrack(track);
  const {durationMs, distance} = getTrackDurationAndDistance(locationHistory);
  const {value: displayDistance, unit: distanceUnit} = kmOrConversion(
    distance,
    unitSystem,
  );
  const preset = useGetPresetById(track?.presetRef?.docId);

  function handlePressDelete() {
    navigation.navigate('ConfirmDeleteTrackBottomSheet', {trackId});
  }

  return (
    <View style={styles.root}>
      <ScrollView bounces={false} contentContainerStyle={styles.content}>
        <BodyText variant="tinyMeta" weight={500} style={styles.dateText}>
          <FormattedObservationDate
            createdDate={track.createdAt}
            variant="long"
          />
        </BodyText>

        <TouchableOpacity
          onPress={() => {
            navigation.navigate('TrackMapPreview', {trackId});
          }}>
          <View pointerEvents="none" style={styles.mapFrame}>
            <MapPreview
              locationHistory={locationHistory}
              observations={trackObservations}
            />
            <View style={styles.stats}>
              <BodyText variant="tinyMeta">
                {millisecondsToHHMMSS(durationMs)}
              </BodyText>
              <View style={styles.statsDivider} />
              <BodyText variant="tinyMeta">
                {displayDistance.toFixed(1)} {distanceUnit}
              </BodyText>
            </View>
          </View>
          <View style={styles.trackCard}>
            <View style={styles.categoryRow}>
              {preset ? (
                <PresetCircleIcon
                  iconId={preset.iconRef?.docId}
                  size="medium"
                  color={preset.color}
                />
              ) : (
                <TrackIcon />
              )}
              <HeaderText variant="header5" style={styles.categoryName}>
                {preset ? preset.name : t(m.fallbackCategoryName)}
              </HeaderText>
            </View>
            {track.tags.notes ? (
              <BodyText style={styles.notes}>{track.tags.notes}</BodyText>
            ) : null}
          </View>
        </TouchableOpacity>

        <Divider />

        <ObservationList
          observations={trackObservations}
          trackColor={preset?.color ?? DARK_GREY}
        />
      </ScrollView>
      <View style={{paddingBottom}}>
        {canDelete && (
          <View style={styles.buttonContainer}>
            <TouchableOpacity onPress={handlePressDelete} style={styles.button}>
              <View style={styles.circle}>
                <MaterialIcons size={18} name="delete" color={DARK_GREY} />
              </View>
              <BodyText variant="tinyMeta">{t(m.delete)}</BodyText>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
};
export function createNavigationOptions({
  intl,
}: {
  intl: (title: MessageDescriptor) => string;
}) {
  return (props: NativeRootNavigationProps<'Track'>) => {
    return {
      headerTitle: intl(m.title),
      headerRight: () => (
        <TrackHeaderRight trackId={props.route.params.trackId} />
      ),
    };
  };
}

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: WHITE,
  },
  content: {
    padding: 20,
    gap: 20,
  },
  dateText: {
    textAlign: 'center',
    textTransform: 'uppercase',
    letterSpacing: 0.36,
  },
  mapFrame: {
    height: MAP_HEIGHT,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: BLUE_GREY,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    overflow: 'hidden',
  },
  stats: {
    position: 'absolute',
    top: 10,
    left: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: WHITE,
  },
  statsDivider: {
    width: 1,
    height: 12,
    backgroundColor: NEW_DARK_GREY,
  },
  trackCard: {
    borderWidth: 1,
    borderColor: BLUE_GREY,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    paddingTop: 10,
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 6,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
  },
  categoryName: {
    flexShrink: 1,
  },
  notes: {
    lineHeight: 21,
  },
  button: {
    width: 100,
    alignItems: 'center',
    gap: 4,
  },
  circle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: BLUE_GREY,
    backgroundColor: WHITE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingTop: 12,
    paddingBottom: 10,
    borderTopWidth: 1,
    borderTopColor: BLUE_GREY,
  },
});
