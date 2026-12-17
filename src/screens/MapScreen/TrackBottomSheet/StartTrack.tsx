import {defineMessages, useIntl} from 'react-intl';
import {StyleSheet, View} from 'react-native';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import * as Sentry from '@sentry/react-native';

import {useNavigationFromHomeTabs} from '../../../hooks/useNavigationWithTypes.ts';
import {useTrackingActions} from '../../../hooks/useTrackingActions.ts';
import StartTrackingIcon from '../../../images/StartTracking.svg';
import {COMAPEO_BLUE} from '../../../lib/styles';
import {LoadingIndicator} from '../../../sharedComponents/LoadingIndicator';
import {toError} from '../../../utils/errors';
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
  const navigation = useNavigationFromHomeTabs();

  function handleStartTracking() {
    startTracking.mutate(undefined, {
      onError: err => {
        Sentry.captureException(err);
        navigation.navigate('ErrorBottomSheet', {
          error: toError(err, 'Tracking failed'),
        });
      },
    });
  }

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
          onPress={handleStartTracking}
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
