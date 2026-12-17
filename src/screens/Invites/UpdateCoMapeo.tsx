import {Linking, Platform, TouchableOpacity} from 'react-native';
import {defineMessages, useIntl} from 'react-intl';

import {ScreenContentWithButtonDockNoHeader} from '../../sharedComponents/ScreenContentWithButtonDock/ScreenContentWithButtonDockNoHeader';
import {IconTitleDescription} from '../../sharedComponents/IconTitleDescription';
import {SecondaryButton} from '../../sharedComponents/Buttons';
import type {NativeRootNavigationProps} from '../../sharedTypes/navigation';
import ErrorIcon from '../../images/Error.svg';
import AppStoreBadge from '../../images/AppStoreBadge.svg';
import GooglePlayBadge from '../../images/GooglePlayBadge.svg';

const APP_STORE_URL = 'https://apps.apple.com/app/id6752997539';
const PLAY_STORE_URL =
  'https://play.google.com/store/apps/details?id=com.comapeo';

const STORE_BADGE = {width: 180, height: 60};

const m = defineMessages({
  title: {
    id: 'screens.UpdateCoMapeo.title',
    defaultMessage: 'Update CoMapeo to use this link',
  },
  description: {
    id: 'screens.UpdateCoMapeo.description',
    defaultMessage:
      'You are using an older version of CoMapeo. Install the latest version below:',
  },
  appStore: {
    id: 'screens.UpdateCoMapeo.appStore',
    defaultMessage: 'Download on the App Store',
  },
  googlePlay: {
    id: 'screens.UpdateCoMapeo.googlePlay',
    defaultMessage: 'Get it on Google Play',
  },
  close: {
    id: 'screens.UpdateCoMapeo.close',
    defaultMessage: 'Close',
  },
});

export const UpdateCoMapeo = ({
  navigation,
}: NativeRootNavigationProps<'UpdateCoMapeo'>) => {
  const {formatMessage: t} = useIntl();

  return (
    <ScreenContentWithButtonDockNoHeader
      testID="UPDATE.screen"
      contentContainerStyle={{flexGrow: 1, alignItems: 'center', gap: 40}}
      bottomButton={
        <SecondaryButton
          fullSize
          text={t(m.close)}
          onPress={() => navigation.goBack()}
        />
      }>
      <IconTitleDescription
        icon={<ErrorIcon />}
        title={t(m.title)}
        description={t(m.description)}
      />
      {Platform.OS === 'ios' ? (
        <TouchableOpacity
          testID="UPDATE.app-store-btn"
          accessibilityRole="link"
          accessibilityLabel={t(m.appStore)}
          onPress={() => Linking.openURL(APP_STORE_URL)}>
          <AppStoreBadge {...STORE_BADGE} />
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          testID="UPDATE.play-store-btn"
          accessibilityRole="link"
          accessibilityLabel={t(m.googlePlay)}
          onPress={() => Linking.openURL(PLAY_STORE_URL)}>
          <GooglePlayBadge {...STORE_BADGE} />
        </TouchableOpacity>
      )}
    </ScreenContentWithButtonDockNoHeader>
  );
};
