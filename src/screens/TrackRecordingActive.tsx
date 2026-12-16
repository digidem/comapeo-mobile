import {StyleSheet} from 'react-native';
import * as Sentry from '@sentry/react-native';
import {BottomSheetWrapper} from '../sharedComponents/BottomSheetWrapper';
import {defineMessages, useIntl} from 'react-intl';
import {DestructiveButton, SecondaryButton} from '../sharedComponents/Buttons';
import {NativeRootNavigationProps} from '../sharedTypes/navigation';
import Error from '../images/Error.svg';
import {useTrackingActions} from '../hooks/useTrackingActions';
import {useTrackState} from '../contexts/TrackStoreContext';
import {IconTitleDescription} from '../sharedComponents/IconTitleDescription';
import {LoadingIndicator} from '../sharedComponents/LoadingIndicator';
import {toError} from '../utils/errors';

const m = defineMessages({
  recordingTracks: {
    id: 'screens.TrackRecordingActive.recordingTracks',
    defaultMessage: 'Recording Tracks!',
  },
  warningMessage: {
    id: 'screens.TrackRecordingActive.warningMessage',
    defaultMessage: 'Tracks is recording. Stop Tracks to continue.',
  },
  stopTracks: {
    id: 'screens.TrackRecordingActive.stopTracks',
    defaultMessage: 'Stop Tracks',
  },
  cancel: {
    id: 'screens.TrackRecordingActive.cancel',
    defaultMessage: 'Cancel',
  },
});

export const TrackRecordingActive = ({
  navigation,
}: NativeRootNavigationProps<'TrackRecordingActive'>) => {
  const {formatMessage} = useIntl();
  const {endTracking, cancelTracking} = useTrackingActions();
  const hasSecondPoint = useTrackState(
    store => store.locationHistory.length > 1,
  );

  function handleTrackingError(err: unknown) {
    Sentry.captureException(err);
    navigation.navigate('ErrorBottomSheet', {
      error: toError(err, 'Tracking failed'),
    });
  }

  function handleStopTracks() {
    if (hasSecondPoint) {
      endTracking.mutate(undefined, {
        onSuccess: () => {
          navigation.replace('TrackCategoryChooser', {
            trackAction: 'saveNew',
          });
        },
        onError: handleTrackingError,
      });
    } else {
      cancelTracking.mutate(undefined, {
        onSuccess: () => {
          navigation.goBack();
        },
        onError: handleTrackingError,
      });
    }
  }

  return (
    <BottomSheetWrapper>
      <IconTitleDescription
        icon={<Error />}
        title={formatMessage(m.recordingTracks)}
        description={formatMessage(m.warningMessage)}
      />
      {endTracking.isPending || cancelTracking.isPending ? (
        <LoadingIndicator size="large" style={styles.loading} />
      ) : (
        <>
          <DestructiveButton
            fullSize={true}
            onPress={handleStopTracks}
            style={{marginTop: 20, alignSelf: 'center'}}
            text={formatMessage(m.stopTracks)}
          />
          <SecondaryButton
            fullSize={true}
            onPress={() => navigation.goBack()}
            style={{marginTop: 20, alignSelf: 'center'}}
            text={formatMessage(m.cancel)}
          />
        </>
      )}
    </BottomSheetWrapper>
  );
};

const styles = StyleSheet.create({
  loading: {
    marginTop: 20,
    alignSelf: 'center',
  },
});
