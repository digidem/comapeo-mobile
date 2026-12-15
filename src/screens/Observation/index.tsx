import {Suspense, useEffect, type ReactNode} from 'react';

import {View, ScrollView, StyleSheet, TouchableOpacity} from 'react-native';
import {defineMessages, useIntl} from 'react-intl';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import {WHITE, DARK_GREY, BLUE_GREY, NEW_DARK_GREY} from '../../lib/styles';

import {FormattedObservationDate} from '../../sharedComponents/FormattedData';
import {PresetHeader} from './PresetHeader';
import {FieldDetails} from './FieldDetails';
import {InsetMapView} from './InsetMapView';
import {NativeNavigationComponent} from '../../sharedTypes/navigation';
import {ObservationHeaderRight} from './ObservationHeaderRight';

import {ButtonFields} from './Buttons.tsx';
import {
  isSavedPhoto,
  isAudioAttachment,
} from '../../lib/attachmentTypeChecks.ts';
import {TrackListItem} from '../ObservationsList/TrackListItem.tsx';
import {useTracks} from '../../hooks/server/track.ts';
import {findAssociatedTrack} from './findAssociatedTrack.ts';
import {Divider} from '../../sharedComponents/Divider.tsx';
import {BodyText} from '../../sharedComponents/Text/BodyText.tsx';
import VerifiedBadge from '../../images/verifiedBadge.svg';
import TracksIcon from '../../images/Tracks.svg';
import {useObservationWithPreset} from '../../hooks/useObservationWithPreset';
import {useFieldsQuery} from '../../hooks/server/fields';
import {Field} from '@comapeo/schema';
import {AudioSavedThumbnail} from '../../sharedComponents/Thumbnails/AudioSavedThumbnail.tsx';
import {useCanEditOrDelete} from '../../hooks/server/useCanEditOrDelete.ts';
import {useDraftObservationActions} from '../../contexts/DraftObservationContext.tsx';
import {useBottomPaddingWithSafeArea} from '../../hooks/useBottomPaddingWithSafeArea.tsx';
import {GalleryPhoto} from './GalleryPhoto.tsx';

const m = defineMessages({
  title: {
    id: '$1screens.Observation.title',
    defaultMessage: 'Observation',
    description:
      'Title of observation screen showing (non-editable) view of observation with map and answered questions',
  },
  photos: {
    id: 'screens.Observation.photos',
    defaultMessage: 'Photos',
    description: 'Label above the photos of an observation',
  },
  audio: {
    id: 'screens.Observation.audio',
    defaultMessage: 'Audio',
    description: 'Label above the audio recordings of an observation',
  },
  track: {
    id: 'screens.Observation.track',
    defaultMessage: 'Track',
    description: 'Label above the track an observation was made on',
  },
  details: {
    id: 'screens.Observation.details',
    defaultMessage: 'Details',
    description: 'Label above the answered questions of an observation',
  },
});

export const ObservationScreen: NativeNavigationComponent<'Observation'> = ({
  route,
  navigation,
}) => {
  const {observationId} = route.params;
  const {formatMessage: t} = useIntl();
  const {observation, preset} = useObservationWithPreset(observationId);
  const {createDraft} = useDraftObservationActions();

  const {data: fieldsData} = useFieldsQuery();
  const {data: tracks} = useTracks();
  const track = findAssociatedTrack({tracks, observationId});
  const {lat, lon, metadata} = observation;
  const paddingBottom = useBottomPaddingWithSafeArea();

  const fields = preset
    ? (preset.fieldRefs
        .map(ref => fieldsData.find(field => field.docId === ref.docId))
        .filter(Boolean) as Field[])
    : [];

  const photos = observation.attachments.filter(isSavedPhoto);
  const audios = observation.attachments.filter(isAudioAttachment);
  // 0 is a valid coordinate, so have to check for undefined rather than falsiness
  const hasLocation = lat !== undefined && lon !== undefined;

  const canEdit = useCanEditOrDelete(observation.createdBy);

  useEffect(() => {
    navigation.setOptions({
      headerRight: () => {
        if (canEdit) {
          return (
            <ObservationHeaderRight
              canEdit={canEdit}
              setObservationToStoreAndNavigateToEdit={() => {
                createDraft({...observation, presetRef: preset});
                navigation.navigate('ObservationEdit');
              }}
            />
          );
        }

        return <ObservationHeaderRight canEdit={canEdit} />;
      },
    });
  }, [canEdit, navigation, observation, createDraft, preset]);

  return (
    <View style={styles.root}>
      <ScrollView bounces={false} contentContainerStyle={styles.content}>
        <TouchableOpacity
          accessibilityLabel="Open Observation Metadata"
          onPress={() => {
            navigation.navigate('ObservationMetadata', {
              observationId,
            });
          }}
          style={styles.dateRow}>
          <VerifiedBadge />
          <View style={styles.dateUnderline}>
            <BodyText variant="tinyMeta" weight={500} style={styles.dateText}>
              <FormattedObservationDate
                createdDate={observation.createdAt}
                variant="long"
              />
            </BodyText>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          disabled={!hasLocation}
          onPress={() => {
            navigation.navigate('ObservationMapPreview', {observationId});
          }}>
          {hasLocation && (
            <InsetMapView
              accuracy={metadata?.position?.coords.accuracy}
              lat={lat}
              lon={lon}
              color={preset?.color}
            />
          )}
          <View
            style={[
              styles.presetCard,
              hasLocation ? styles.presetCardBelowMap : styles.presetCardAlone,
            ]}>
            <PresetHeader preset={preset} />
            {observation.tags.notes ? (
              <BodyText style={styles.notes}>{observation.tags.notes}</BodyText>
            ) : null}
          </View>
        </TouchableOpacity>

        {track && (
          <>
            <Divider />
            <View style={styles.listSection}>
              <SectionLabel
                icon={<TracksIcon width={24} height={24} fill={DARK_GREY} />}
                label={t(m.track)}
              />
              <TrackListItem
                track={track}
                testID={`trackListItem:${track.docId}`}
                style={styles.trackItem}
                onPress={() => {
                  navigation.push('Track', {trackId: track.docId});
                }}
              />
            </View>
          </>
        )}

        {photos.length > 0 && (
          <>
            <Divider />
            <View style={styles.photoSection}>
              <SectionLabel
                icon={
                  <MaterialIcons
                    name="photo-camera"
                    size={24}
                    color={DARK_GREY}
                  />
                }
                label={t(m.photos)}
              />
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.gallery}
                contentContainerStyle={styles.galleryContent}>
                {photos.map(photo => (
                  <GalleryPhoto
                    key={photo.driveDiscoveryId + photo.hash + photo.type}
                    photo={photo}
                    onPress={() => {
                      navigation.navigate('AttachedPhotoPreviewModal', {
                        photo,
                        observationDocId: observationId,
                      });
                    }}
                  />
                ))}
              </ScrollView>
            </View>
          </>
        )}

        {audios.length > 0 && (
          <>
            <Divider />
            <View style={styles.listSection}>
              <SectionLabel
                icon={<MaterialIcons name="mic" size={24} color={DARK_GREY} />}
                label={t(m.audio)}
              />
              {audios.map(audio => (
                <Suspense
                  key={audio.driveDiscoveryId + audio.hash + audio.type}
                  fallback={null}>
                  <AudioSavedThumbnail
                    audio={audio}
                    observationId={observationId}
                  />
                </Suspense>
              ))}
            </View>
          </>
        )}

        {fields.length > 0 && (
          <>
            <Divider />
            <View style={styles.listSection}>
              <SectionLabel
                icon={
                  <MaterialIcons
                    name="format-list-bulleted"
                    size={24}
                    color={DARK_GREY}
                  />
                }
                label={t(m.details)}
              />
              <FieldDetails tags={observation.tags} fields={fields} />
            </View>
          </>
        )}
      </ScrollView>
      <View style={{paddingBottom}}>
        <ButtonFields observationId={observationId} fields={fields} />
      </View>
    </View>
  );
};

function SectionLabel({icon, label}: {icon: ReactNode; label: string}) {
  return (
    <View style={styles.sectionLabel}>
      {icon}
      <BodyText variant="tinyMeta" weight={500} style={styles.sectionLabelText}>
        {label}
      </BodyText>
    </View>
  );
}

ObservationScreen.navTitle = m.title;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: WHITE,
  },
  content: {
    padding: 20,
    gap: 20,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  dateUnderline: {
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderColor: NEW_DARK_GREY,
  },
  dateText: {
    textTransform: 'uppercase',
    letterSpacing: 0.36,
  },
  presetCard: {
    borderWidth: 1,
    borderColor: BLUE_GREY,
    paddingTop: 10,
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 6,
  },
  presetCardBelowMap: {
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  },
  presetCardAlone: {
    borderRadius: 12,
  },
  notes: {
    lineHeight: 21,
  },
  photoSection: {
    gap: 10,
  },
  gallery: {
    marginHorizontal: -20,
  },
  galleryContent: {
    paddingHorizontal: 20,
    gap: 10,
  },
  listSection: {
    gap: 15,
  },
  trackItem: {
    paddingHorizontal: 0,
    paddingVertical: 0,
    borderBottomWidth: 0,
  },
  sectionLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sectionLabelText: {
    textTransform: 'uppercase',
    letterSpacing: 0.36,
  },
});
