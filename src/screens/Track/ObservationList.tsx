import {StyleSheet, View} from 'react-native';
import {Observation} from '@comapeo/schema';
import {defineMessages, useIntl} from 'react-intl';
import {useOwnDeviceInfo} from '@comapeo/core-react';

import NotebookPenIcon from '../../images/NotebookPen.svg';
import {ObservationListItem} from '../ObservationsList/ObservationListItem.tsx';
import {useNavigationFromRoot} from '../../hooks/useNavigationWithTypes.ts';
import {BodyText} from '../../sharedComponents/Text/BodyText.tsx';
import {DARK_GREY, NEW_DARK_GREY} from '../../lib/styles.ts';

const m = defineMessages({
  observations: {
    id: '$1screens.Track.ObservationList.observations',
    defaultMessage: 'Observations',
  },
});

export function ObservationList({
  observations,
  trackColor,
}: {
  observations: Array<Observation & {createdBy?: string}>;
  trackColor: string;
}) {
  const navigation = useNavigationFromRoot();
  const {formatMessage} = useIntl();
  const {data: deviceInfo} = useOwnDeviceInfo();

  return (
    <View style={styles.section}>
      <View style={styles.label}>
        <NotebookPenIcon width={24} height={24} color={DARK_GREY} />
        <BodyText variant="tinyMeta" weight={500} style={styles.labelText}>
          {formatMessage(m.observations)}{' '}
          <BodyText variant="tinyMeta" style={styles.count}>
            ({observations.length})
          </BodyText>
        </BodyText>
      </View>
      <View>
        {observations.map(observation => (
          <ObservationListItem
            key={observation.docId}
            testID={`observationListItem:${observation.docId}`}
            observation={observation}
            dateVariant="long"
            showSyncedIndicator={deviceInfo.deviceId !== observation.createdBy}
            trackColor={trackColor}
            style={styles.listItem}
            onPress={() => {
              navigation.push('Observation', {
                observationId: observation.docId,
              });
            }}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 10,
  },
  label: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  labelText: {
    textTransform: 'uppercase',
    letterSpacing: 0.36,
  },
  count: {
    color: NEW_DARK_GREY,
  },
  listItem: {
    paddingHorizontal: 0,
  },
});
