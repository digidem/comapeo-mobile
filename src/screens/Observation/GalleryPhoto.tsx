import {Suspense, useState} from 'react';
import {
  Image,
  StyleSheet,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import {useAttachmentUrlQuery} from '../../hooks/server/media';
import {AlertIcon} from '../../sharedComponents/icons';
import {SavedPhoto} from '../../sharedTypes';
import {BLUE_GREY, DARK_GREY} from '../../lib/styles';

// Android cameras shoot 4:3 and iPhones 16:9. Boxes stay between 3:4 and 4:3 so a
// landscape box fits the screen width, and other shapes fit inside their box uncropped.
const PORTRAIT_ASPECT_RATIO = 3 / 4;
const LANDSCAPE_ASPECT_RATIO = 4 / 3;
const SCREEN_PADDING = 20;

const boxAspectRatio = (photoAspectRatio: number) =>
  Math.min(
    Math.max(photoAspectRatio, PORTRAIT_ASPECT_RATIO),
    LANDSCAPE_ASPECT_RATIO,
  );

const usePhotoHeight = () => {
  const {width} = useWindowDimensions();
  return (width - 2 * SCREEN_PADDING) / LANDSCAPE_ASPECT_RATIO;
};

export function GalleryPhoto({
  photo,
  onPress,
}: {
  photo: SavedPhoto;
  onPress: () => void;
}) {
  const height = usePhotoHeight();
  return (
    <Suspense fallback={<View style={[styles.photo, {height}]} />}>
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
  const height = usePhotoHeight();

  if (image.error || loadError) {
    return (
      <View style={[styles.photo, styles.error, {height}]}>
        <AlertIcon />
      </View>
    );
  }

  return (
    <TouchableOpacity
      accessibilityLabel="View saved photo."
      onPress={onPress}
      style={[styles.photo, {height, aspectRatio}]}>
      <Image
        source={{uri: image.url}}
        style={styles.image}
        resizeMode="contain"
        onLoad={({nativeEvent: {source}}) =>
          setAspectRatio(boxAspectRatio(source.width / source.height))
        }
        onError={() => setLoadError(true)}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  photo: {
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
