import {StyleSheet, View} from 'react-native';
import {Observation} from '@comapeo/schema';
import {defineMessages, useIntl} from 'react-intl';
import {useOwnDeviceInfo} from '@comapeo/core-react';

import NotebookPenIcon from '../../images/NotebookPen.svg';
import {ObservationListItem} from '../ObservationsList/ObservationListItem.tsx';
import {useNavigationFromRoot} from '../../hooks/useNavigationWithTypes.ts';
import {BodyText} from '../../sharedComponents/Text/BodyText.tsx';
import {SectionLabel} from '../../sharedComponents/SectionLabel.tsx';
import {DARK_GREY, NEW_DARK_GREY} from '../../lib/styles.ts';

const m = defineMessages({
  observations: {
    id: '$1screens.Track.ObservationList.observations',
    defaultMessage: 'Observations',
  },
});

export function ObservationList({
  observations,
}: {
  observations: Array<Observation & {createdBy?: string}>;
}) {
  const navigation = useNavigationFromRoot();
  const {formatMessage} = useIntl();
  const {data: deviceInfo} = useOwnDeviceInfo();

  return (
    <View style={styles.section}>
      <SectionLabel
        icon={<NotebookPenIcon width={24} height={24} color={DARK_GREY} />}>
        {formatMessage(m.observations)}{' '}
        <BodyText variant="tinyMeta" style={styles.count}>
          ({observations.length})
        </BodyText>
      </SectionLabel>
      <View>
        {observations.map(observation => (
          <ObservationListItem
            key={observation.docId}
            testID={`observationListItem:${observation.docId}`}
            observation={observation}
            showSyncedIndicator={deviceInfo.deviceId !== observation.createdBy}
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
  count: {
    color: NEW_DARK_GREY,
  },
  listItem: {
    paddingHorizontal: 0,
  },
});
