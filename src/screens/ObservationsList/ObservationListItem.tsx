import {Suspense, memo} from 'react';
import {StyleSheet, TouchableOpacity, View} from 'react-native';
import MaterialIcon from '@react-native-vector-icons/material-icons';

import {PresetCircleIcon} from '../../sharedComponents/icons/PresetIcon';
import {Attachment, ViewStyleProp} from '../../sharedTypes';
import {Observation} from '@comapeo/schema';
import {
  FormattedObservationDate,
  FormattedPresetName,
} from '../../sharedComponents/FormattedData';
import {PhotoAttachmentView} from '../../sharedComponents/PhotoAttachmentView.tsx';
import {isSavedPhoto} from '../../lib/attachmentTypeChecks.ts';
import {matchPreset} from '../../lib/utils';
import {HeaderText} from '../../sharedComponents/Text/HeaderText.tsx';
import {BodyText} from '../../sharedComponents/Text/BodyText.tsx';
import {LoadingIndicator} from '../../sharedComponents/LoadingIndicator';
import {usePresetsQuery} from '../../hooks/server/presets.ts';
import {
  COMAPEO_BLUE,
  NEW_DARK_GREY,
  VERY_LIGHT_GREY,
} from '../../lib/styles.ts';

interface ObservationListItemProps {
  style?: ViewStyleProp;
  observation: Observation;
  testID: string;
  onPress: (id: string) => void;
  dateVariant: 'time' | 'long';
  isFromOtherDevice?: boolean;
  trackCategoryColor?: string;
}

type PhotoAttachment = Omit<Attachment, 'type'> & {type: 'photo'};

const photoSize = 50;
const photoOverlap = 10;

export const ObservationListItem = memo<ObservationListItemProps>(
  ObservationListItemNotMemoized,
);

function ObservationListItemNotMemoized({
  style,
  observation,
  testID,
  onPress,
  dateVariant,
  isFromOtherDevice,
  trackCategoryColor,
}: ObservationListItemProps) {
  return (
    <TouchableOpacity
      onPress={() => onPress(observation.docId)}
      testID={testID}
      style={{flex: 1, minHeight: 90}}>
      <Suspense
        fallback={
          <View style={[styles.container, style]}>
            <LoadingIndicator />
          </View>
        }>
        <ObservationListItemInner
          observation={observation}
          dateVariant={dateVariant}
          isFromOtherDevice={isFromOtherDevice}
          trackColor={trackCategoryColor}
          style={style}
        />
      </Suspense>
    </TouchableOpacity>
  );
}

function ObservationListItemInner({
  style,
  observation,
  dateVariant,
  isFromOtherDevice,
  trackColor,
}: {
  style?: ViewStyleProp;
  observation: Observation;
  dateVariant: 'time' | 'long';
  isFromOtherDevice?: boolean;
  trackColor?: string;
}) {
  const {data: allPresets} = usePresetsQuery();
  const preset = matchPreset(observation.tags, allPresets);
  const photos = observation.attachments.filter(isSavedPhoto);

  return (
    <View style={[styles.container, style]}>
      <View
        style={[
          styles.content,
          trackColor && [styles.trackRule, {borderLeftColor: trackColor}],
        ]}>
        <View style={styles.text}>
          <HeaderText variant="header5" style={styles.title}>
            <FormattedPresetName preset={preset} />
          </HeaderText>
          <View style={styles.timeRow}>
            {isFromOtherDevice && (
              <MaterialIcon name="group" size={16} color={COMAPEO_BLUE} />
            )}
            <BodyText variant="tinyMeta" style={styles.time}>
              <FormattedObservationDate
                createdDate={observation.createdAt}
                variant={dateVariant}
              />
            </BodyText>
          </View>
        </View>
        {photos.length ? (
          <View style={styles.photoContainer}>
            <PhotoStack photos={photos} />
            <View style={styles.smallIconContainer}>
              <PresetCircleIcon
                iconId={preset?.iconRef?.docId}
                testID={`OBS.${preset?.name}-list-icon`}
                size="small"
                color={preset?.color}
              />
            </View>
          </View>
        ) : (
          <PresetCircleIcon
            iconId={preset?.iconRef?.docId}
            size="medium"
            testID={`OBS.${preset?.name}-list-icon`}
            color={preset?.color}
          />
        )}
      </View>
    </View>
  );
}

function PhotoStack({photos}: {photos: PhotoAttachment[]}) {
  return (
    <View
      style={{
        width: photoSize + (photos.length - 1) * photoOverlap,
        height: photoSize,
      }}>
      {photos.map((photo, idx) => (
        <PhotoAttachmentView
          key={`${photo.driveDiscoveryId}/${photo.type}/${photo.name}`}
          attachment={photo}
          variant="thumbnail"
          style={[styles.photo, {left: idx * photoOverlap}]}
          resizeMode="cover"
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    justifyContent: 'center',
    borderBottomColor: VERY_LIGHT_GREY,
    borderBottomWidth: 1,
    width: '100%',
    padding: 20,
    flex: 1,
    minHeight: 90,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  trackRule: {
    borderLeftWidth: 5,
    paddingLeft: 15,
  },
  text: {
    flex: 1,
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  title: {
    lineHeight: 26,
  },
  time: {
    color: NEW_DARK_GREY,
    lineHeight: 19,
  },
  photoContainer: {
    position: 'relative',
    marginRight: -5,
  },
  photo: {
    borderRadius: 5,
    overflow: 'hidden',
    position: 'absolute',
    width: photoSize,
    height: photoSize,
    top: 0,
    borderWidth: 2,
    borderColor: 'white',
    borderStyle: 'solid',
  },
  smallIconContainer: {position: 'absolute', right: -5, bottom: -2},
});
