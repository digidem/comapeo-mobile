import {memo} from 'react';
import {StyleSheet, TouchableOpacity, View} from 'react-native';
import {FormattedObservationDate} from '../../sharedComponents/FormattedData.tsx';
import {Track} from '@comapeo/schema';
import {ViewStyleProp} from '../../sharedTypes/index';
import {defineMessages, useIntl} from 'react-intl';
import TrackIcon from '../../images/Track.svg';
import {BodyText} from '../../sharedComponents/Text/BodyText.tsx';
import {HeaderText} from '../../sharedComponents/Text/HeaderText.tsx';
import {PresetCircleIcon} from '../../sharedComponents/icons/PresetIcon';
import {usePresetsQuery} from '../../hooks/server/presets.ts';
import {BLUE_GREY, NEW_DARK_GREY, VERY_LIGHT_GREY} from '../../lib/styles.ts';
import {
  getLocationHistoryFromTrack,
  getTrackDurationAndDistance,
} from '../../utils/trackMetrics.ts';
import {millisecondsToHHMMSS} from '../../lib/millisecondsToFormattedTime.ts';
import {kmOrConversion} from '../../lib/unitConversion.ts';
import {useUnitSystem} from '../../contexts/UnitSystemStoreContext.ts';

const m = defineMessages({
  track: {
    id: 'screens.ObservationList.TrackListItem.Track',
    defaultMessage: 'Track',
  },
});

interface TrackListItemProps {
  style?: ViewStyleProp;
  track: Track;
  testID: string;
  onPress: () => void;
}

const TrackObservationItemNotMemoized = ({
  style,
  track,
  testID,
  onPress,
}: TrackListItemProps) => {
  const {formatMessage} = useIntl();
  const unitSystem = useUnitSystem();
  const {data: allPresets} = usePresetsQuery();
  const matchedPreset =
    track.presetRef && allPresets.find(p => p.docId === track.presetRef?.docId);

  const {durationMs, distance} = getTrackDurationAndDistance(
    getLocationHistoryFromTrack(track),
  );
  const {value: displayDistance, unit: distanceUnit} = kmOrConversion(
    distance,
    unitSystem,
  );

  return (
    <TouchableOpacity
      onPress={onPress}
      testID={testID}
      style={styles.touchable}>
      <View style={[styles.container, style]}>
        {matchedPreset ? (
          <PresetCircleIcon
            iconId={matchedPreset.iconRef?.docId}
            size="medium"
            color={matchedPreset.color}
          />
        ) : (
          <TrackIcon />
        )}
        <View style={styles.details}>
          <HeaderText variant="header5" style={styles.name}>
            {matchedPreset ? matchedPreset.name : formatMessage(m.track)}
          </HeaderText>
          <View style={styles.metaRow}>
            <BodyText variant="tinyMeta" style={styles.meta}>
              <FormattedObservationDate
                createdDate={track.createdAt}
                variant="time"
              />
            </BodyText>
            <View style={styles.divider} />
            <BodyText variant="tinyMeta" style={styles.meta}>
              {millisecondsToHHMMSS(durationMs)}
            </BodyText>
            <BodyText variant="tinyMeta" style={styles.meta}>
              {displayDistance.toFixed(1)} {distanceUnit}
            </BodyText>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export const TrackListItem = memo<TrackListItemProps>(
  TrackObservationItemNotMemoized,
);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: 'white',
    alignItems: 'center',
    gap: 12,
    borderBottomColor: VERY_LIGHT_GREY,
    borderBottomWidth: 1,
    width: '100%',
    paddingHorizontal: 10,
    paddingVertical: 20,
    flex: 1,
  },
  details: {
    flex: 1,
  },
  name: {
    lineHeight: 26,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 10,
  },
  meta: {
    color: NEW_DARK_GREY,
    lineHeight: 19,
  },
  divider: {
    width: 1,
    height: 12,
    backgroundColor: BLUE_GREY,
  },
  touchable: {
    flex: 1,
  },
});
