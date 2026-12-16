import {defineMessages, useIntl} from 'react-intl';
import {StyleSheet, View} from 'react-native';
import MaterialIcons from '@react-native-vector-icons/material-icons';

import {useTrackingActions} from '../../../hooks/useTrackingActions.ts';
import StartTrackingIcon from '../../../images/StartTracking.svg';
import {COMAPEO_BLUE} from '../../../lib/styles';
import {LoadingIndicator} from '../../../sharedComponents/LoadingIndicator';
import {TrackButton} from './TrackButton';
import {TrackStatusLabel} from './TrackStatusLabel';

const m = defineMessages({
  readyToRecord: {
    id: 'TrackBottomSheet.StartStopTrack.readyToRecord',
    defaultMessage: 'Ready to record new track?',
  },
  start: {
    id: '$1TrackBottomSheet.StartTrack.start',
    defaultMessage: 'Start',
  },
});

export const StartTrack = () => {
  const {formatMessage} = useIntl();
  const {startTracking} = useTrackingActions();

  return (
    <View style={styles.container}>
      <TrackStatusLabel
        renderIcon={({color, size}) => (
          <MaterialIcons name="emoji-people" size={size} color={color} />
        )}
        text={formatMessage(m.readyToRecord)}
      />
      {startTracking.isPending ? (
        <LoadingIndicator size="large" />
      ) : (
        <TrackButton
          testID="TRACK.start-btn"
          color={COMAPEO_BLUE}
          icon={<StartTrackingIcon />}
          text={formatMessage(m.start)}
          onPress={() => startTracking.mutate()}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flex: 1,
    gap: 16,
  },
});
