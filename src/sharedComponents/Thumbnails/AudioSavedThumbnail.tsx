import {StyleSheet, TouchableOpacity, View} from 'react-native';
import {useAudioPlayer, useAudioPlayerStatus} from 'expo-audio';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import {AudioAttachment} from '../../sharedTypes/audio';
import {useNavigationFromRoot} from '../../hooks/useNavigationWithTypes';
import {useObservationWithPreset} from '../../hooks/useObservationWithPreset';
import {useAttachmentUrlQuery} from '../../hooks/server/media';
import {
  DARK_GREY,
  NEW_DARK_GREY,
  VERY_LIGHT_GREY,
  WHITE,
} from '../../lib/styles';
import {DateDistance} from '../DateDistance';
import {RUBIK} from '../../lib/fonts';
import {BodyText} from '../Text/BodyText';
import {millisecondsToMMSS} from '../../lib/millisecondsToFormattedTime';

type Props = {
  audio: AudioAttachment;
  observationId: string;
};

export const AudioSavedThumbnail = ({audio, observationId}: Props) => {
  const {navigate} = useNavigationFromRoot();
  const {observation} = useObservationWithPreset(observationId);
  const {url} = useAttachmentUrlQuery(audio, 'original');
  const status = useAudioPlayerStatus(useAudioPlayer({uri: url}));
  const createdAt = audio.createdAt || observation.createdAt;

  return (
    <TouchableOpacity
      onPress={() =>
        navigate('AudioAttachmentPlaybackScreen', {
          driveDiscoveryId: audio.driveDiscoveryId,
          name: audio.name,
          type: audio.type,
          createdAt,
        })
      }
      style={styles.container}
      accessibilityLabel="Play audio recording.">
      <View style={styles.iconContainer}>
        <MaterialIcons name="volume-up" size={20} color={NEW_DARK_GREY} />
      </View>
      <BodyText variant="tinyMeta" weight={500}>
        {status.isLoaded ? millisecondsToMMSS(status.duration * 1000) : null}
      </BodyText>
      <DateDistance date={new Date(createdAt)} style={styles.date} />
      <MaterialIcons name="chevron-right" size={24} color={DARK_GREY} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 70,
    paddingRight: 20,
    backgroundColor: WHITE,
    borderWidth: 1,
    borderColor: VERY_LIGHT_GREY,
    borderRadius: 6,
  },
  iconContainer: {
    width: 70,
    height: 70,
    alignItems: 'center',
    justifyContent: 'center',
  },
  date: {
    flex: 1,
    fontSize: 12,
    fontFamily: RUBIK[400],
    color: NEW_DARK_GREY,
  },
});
