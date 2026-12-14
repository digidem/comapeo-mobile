import {View, StyleSheet} from 'react-native';
import {FormattedPresetName} from '../../sharedComponents/FormattedData';
import {PresetCircleIcon} from '../../sharedComponents/icons/PresetIcon';
import {Preset} from '@comapeo/schema';
import {ViewStyleProp} from '../../sharedTypes';
import {HeaderText} from '../../sharedComponents/Text/HeaderText';

export const PresetHeader = ({
  preset,
  style,
}: {
  preset?: Preset;
  style?: ViewStyleProp;
}) => {
  return (
    <View style={[styles.categoryIconContainer, style]}>
      <PresetCircleIcon
        size="medium"
        iconId={preset?.iconRef?.docId}
        testID={`OBS.${preset?.name}-view-icon`}
        color={preset?.color}
      />
      <HeaderText variant="header5" numberOfLines={1} style={styles.name}>
        <FormattedPresetName preset={preset} />
      </HeaderText>
    </View>
  );
};

const styles = StyleSheet.create({
  categoryIconContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    paddingVertical: 10,
  },
  name: {
    flexShrink: 1,
  },
});
