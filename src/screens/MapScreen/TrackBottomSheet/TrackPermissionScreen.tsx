import {View} from 'react-native';
import {defineMessages, useIntl} from 'react-intl';

import {IconTitleDescription} from '../../../sharedComponents/IconTitleDescription';
import {
  AllowPermissionButton,
  OpenSettingsButton,
} from '../../../sharedComponents/PermissionButtons';
import {DARK_ORANGE} from '../../../lib/styles';
import HikingIcon from '../../../images/Hiking.svg';
import {useHeaderHeight} from '@react-navigation/elements';

const m = defineMessages({
  title: {
    id: '$1screens.MapScreen.TrackBottomSheet.permissionTitle',
    defaultMessage: 'Record Tracks',
  },
});

// The hiker drawing fills only part of its viewBox, so it needs a bigger box to match the design
const ICON_SIZE = 100;

// Shown instead of the map when location is denied
export const TrackPermissionScreen = ({
  description,
  canAskAgain,
  onAllow,
  onOpenSettings,
}: {
  description: string;
  canAskAgain: boolean;
  onAllow: () => void;
  onOpenSettings: () => void;
}) => {
  const {formatMessage} = useIntl();
  const headerHeight = useHeaderHeight();
  return (
    <>
      <View
        testID="TRACK.permission"
        style={{
          flexGrow: 1,
          justifyContent: 'center',
          marginTop: headerHeight,
        }}>
        <IconTitleDescription
          icon={
            <HikingIcon
              color={DARK_ORANGE}
              width={ICON_SIZE}
              height={ICON_SIZE}
            />
          }
          title={formatMessage(m.title)}
          description={description}
        />
      </View>
      <View style={{flex: 0, alignItems: 'center'}}>
        {canAskAgain ? (
          <AllowPermissionButton
            testID="TRACK.permission-allow-btn"
            onPress={onAllow}
          />
        ) : (
          <OpenSettingsButton
            testID="TRACK.permission-settings-btn"
            onPress={onOpenSettings}
          />
        )}
      </View>
    </>
  );
};
