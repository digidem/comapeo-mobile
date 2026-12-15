import {type FC, useCallback, useRef, useState} from 'react';
import {View, SectionList, StyleSheet} from 'react-native';
import {Track} from '@comapeo/schema';
import {FormattedDate, MessageDescriptor, defineMessages} from 'react-intl';
import {useFocusEffect} from '@react-navigation/native';
import {useOwnDeviceInfo} from '@comapeo/core-react';
import {ObservationListItem} from './ObservationListItem';
import {ObservationEmptyView} from './ObservationsEmptyView';
import {NativeHomeTabsNavigationProps} from '../../sharedTypes/navigation';
import {DARK_GREY, VERY_LIGHT_GREY, WHITE} from '../../lib/styles';
import {TrackListItem} from './TrackListItem';
import {useObservations} from '../../hooks/server/observations';
import {useTracks} from '../../hooks/server/track';
import {useAuthContext} from '../../contexts/AuthContext';
import {ObservationFilterToggle} from './ObservationFilterToggle';
import {usePresetsQuery} from '../../hooks/server/presets';
import {buildListSections, type ListRow} from './buildListSections';
import {BodyText} from '../../sharedComponents/Text/BodyText';

const m = defineMessages({
  observationListTitle: {
    id: 'screens.ObservationList.observationListTitle',
    defaultMessage: 'Observations',
    description: 'Title of screen with list of observations',
  },
});

const ONE_HOUR = 60 * 60 * 1000;

const keyExtractor = (row: ListRow) =>
  row.type === 'track'
    ? row.track.docId
    : `${row.track?.docId}/${row.observation.docId}`;

export const ObservationsList: FC<
  NativeHomeTabsNavigationProps<'ObservationsList'>
> & {
  navTitle: MessageDescriptor;
} = ({navigation}) => {
  const {data: observations} = useObservations();
  const {data: tracks} = useTracks();
  const {authState} = useAuthContext();
  const {data: deviceInfo} = useOwnDeviceInfo();

  const [filterMode, setFilterMode] = useState<'all' | 'mine'>('all');
  const lastInteractionRef = useRef<number | null>(null);

  useFocusEffect(
    useCallback(() => {
      if (
        lastInteractionRef.current !== null &&
        Date.now() - lastInteractionRef.current > ONE_HOUR
      ) {
        setFilterMode('all');
        lastInteractionRef.current = null;
      }
    }, []),
  );

  function handleFilterModeChange(mode: 'all' | 'mine') {
    setFilterMode(mode);
    lastInteractionRef.current = mode === 'mine' ? Date.now() : null;
  }

  const {data: presets} = usePresetsQuery();

  const isShown = (item: {createdBy?: string}) =>
    filterMode === 'all' || item.createdBy === deviceInfo.deviceId;

  const sections = buildListSections(
    observations.filter(isShown),
    tracks.filter(isShown),
  );

  // Default to grey for a track without a category
  const getTrackColor = (track: Track) =>
    presets.find(p => p.docId === track.presetRef?.docId)?.color ?? DARK_GREY;

  if ((!observations.length && !tracks.length) || authState === 'obscured') {
    return <ObservationEmptyView />;
  }

  return (
    <View style={styles.container} testID="OBS.list-scrn">
      <ObservationFilterToggle
        filterMode={filterMode}
        onFilterModeChange={handleFilterModeChange}
      />
      {/* re: https://github.com/digidem/comapeo-mobile/issues/586  */}
      <SectionList
        sections={sections}
        keyExtractor={keyExtractor}
        style={styles.container}
        stickySectionHeadersEnabled={false}
        windowSize={3}
        removeClippedSubviews
        renderSectionHeader={({section}) => (
          <View style={styles.dateHeader}>
            <BodyText
              variant="tinyMeta"
              weight={500}
              style={styles.dateHeaderText}>
              <FormattedDate
                value={new Date(section.date)}
                month="short"
                day="2-digit"
                year="numeric"
              />
            </BodyText>
          </View>
        )}
        renderItem={({item: row}) => {
          switch (row.type) {
            case 'observation':
              return (
                <ObservationListItem
                  testID={`observationListItem:${row.observation.docId}`}
                  observation={row.observation}
                  dateVariant="time"
                  showSyncedIndicator={
                    deviceInfo.deviceId !== row.observation.createdBy
                  }
                  trackColor={row.track && getTrackColor(row.track)}
                  style={styles.listItem}
                  onPress={() =>
                    navigation.navigate('Observation', {
                      observationId: row.observation.docId,
                    })
                  }
                />
              );
            case 'track':
              return (
                <TrackListItem
                  testID={`trackListItem:${row.track.docId}`}
                  track={row.track}
                  style={styles.listItem}
                  onPress={() => {
                    navigation.navigate('Track', {trackId: row.track.docId});
                  }}
                />
              );
          }
        }}
      />
    </View>
  );
};

ObservationsList.navTitle = m.observationListTitle;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: WHITE,
  },
  listItem: {
    minHeight: 90,
  },
  dateHeader: {
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: VERY_LIGHT_GREY,
  },
  dateHeaderText: {
    textTransform: 'uppercase',
    letterSpacing: 0.36,
  },
});
