import {Suspense, useState} from 'react';
import {Image, StyleSheet, TouchableOpacity, View} from 'react-native';
import {useAttachmentUrlQuery} from '../../hooks/server/media';
import {AlertIcon} from '../../sharedComponents/icons';
import {SavedPhoto} from '../../sharedTypes';
import {BLUE_GREY, DARK_GREY} from '../../lib/styles';

const PHOTO_HEIGHT = 320;
const PORTRAIT_ASPECT_RATIO = 3 / 4;

export function GalleryPhoto({
  photo,
  onPress,
}: {
  photo: SavedPhoto;
  onPress: () => void;
}) {
  return (
    <Suspense fallback={<View style={styles.photo} />}>
      <GalleryPhotoInner photo={photo} onPress={onPress} />
    </Suspense>
  );
}

function GalleryPhotoInner({
  photo,
  onPress,
}: {
  photo: SavedPhoto;
  onPress: () => void;
}) {
  const image = useAttachmentUrlQuery(photo, 'preview');
  const [aspectRatio, setAspectRatio] = useState(PORTRAIT_ASPECT_RATIO);
  const [loadError, setLoadError] = useState(false);

  if (image.error || loadError) {
    return (
      <View style={[styles.photo, styles.error]}>
        <AlertIcon />
      </View>
    );
  }

  return (
    <TouchableOpacity
      accessibilityLabel="View saved photo."
      onPress={onPress}
      style={[styles.photo, {aspectRatio}]}>
      <Image
        source={{uri: image.url}}
        style={styles.image}
        resizeMode="cover"
        onLoad={({nativeEvent: {source}}) =>
          setAspectRatio(source.width / source.height)
        }
        onError={() => setLoadError(true)}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  photo: {
    height: PHOTO_HEIGHT,
    aspectRatio: PORTRAIT_ASPECT_RATIO,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BLUE_GREY,
    backgroundColor: DARK_GREY,
    overflow: 'hidden',
  },
  error: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
