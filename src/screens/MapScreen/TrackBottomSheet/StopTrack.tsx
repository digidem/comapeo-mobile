import {useMemo} from 'react';
import {defineMessages, useIntl} from 'react-intl';
import {StyleSheet, View} from 'react-native';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import * as Sentry from '@sentry/react-native';

import {useTrackState} from '../../../contexts/TrackStoreContext.tsx';
import {usePresetsQuery} from '../../../hooks/server/presets';
import {useNavigationFromHomeTabs} from '../../../hooks/useNavigationWithTypes.ts';
import {useTrackingActions} from '../../../hooks/useTrackingActions.ts';
import StopTrackingIcon from '../../../images/StopTracking.svg';
import {WARNING_RED} from '../../../lib/styles';
import {LoadingIndicator} from '../../../sharedComponents/LoadingIndicator';
import {toError} from '../../../utils/errors';
import {TrackButton} from './TrackButton';
import {TrackStatusLabel} from './TrackStatusLabel';

const m = defineMessages({
  recording: {
    id: '$1TrackBottomSheet.StopTrack.recording',
    defaultMessage: 'Recording…',
  },
  end: {
    id: '$1TrackBottomSheet.StopTrack.end',
    defaultMessage: 'End',
  },
});

export const StopTrack = () => {
  const {formatMessage} = useIntl();
  const {endTracking} = useTrackingActions();
  const navigation = useNavigationFromHomeTabs();
  const {data: presets} = usePresetsQuery();
  const hasSecondPoint = useTrackState(
    store => store.locationHistory.length > 1,
  );
  const trackPresets = useMemo(
    () => presets?.filter(p => p.geometry.includes('line')) ?? [],
    [presets],
  );

  function finishTracking() {
    if (!hasSecondPoint) {
      navigation.navigate('DidNotMoveBottomSheet');
      return;
    }

    navigation.setParams({trackingOpen: false});
    endTracking.mutate(undefined, {
      onSuccess: () => {
        if (trackPresets.length === 0) {
          navigation.navigate('SaveTrack');
        } else {
          navigation.navigate('TrackCategoryChooser', {
            trackAction: 'saveNew',
          });
        }
      },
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
          <MaterialIcons name="directions-walk" size={size} color={color} />
        )}
        text={formatMessage(m.recording)}
      />
      {endTracking.isPending ? (
        <LoadingIndicator size="large" />
      ) : (
        <TrackButton
          testID="TRACK.end-btn"
          color={WARNING_RED}
          icon={<StopTrackingIcon />}
          text={formatMessage(m.end)}
          onPress={finishTracking}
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
