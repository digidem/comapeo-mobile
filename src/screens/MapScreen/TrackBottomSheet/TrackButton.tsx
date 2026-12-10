import type {ReactNode} from 'react';
import {StyleSheet, TouchableOpacity, View} from 'react-native';

import {FULL_SIZE_BUTTON_WIDTH} from '../../../constants';
import {WHITE} from '../../../lib/styles';
import {buttonStyles} from '../../../sharedComponents/Buttons';
import {HeaderText} from '../../../sharedComponents/Text/HeaderText';

export const TrackButton = ({
  color,
  icon,
  text,
  onPress,
  testID,
}: {
  color: string;
  icon: ReactNode;
  text: string;
  onPress: () => void;
  testID: string;
}) => {
  return (
    <TouchableOpacity
      testID={testID}
      style={[buttonStyles.base, styles.button, {backgroundColor: color}]}
      onPress={onPress}>
      <View style={styles.icon}>{icon}</View>
      <HeaderText variant="header5" style={styles.text}>
        {text}
      </HeaderText>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    width: FULL_SIZE_BUTTON_WIDTH,
  },
  icon: {
    position: 'absolute',
    left: 30,
  },
  text: {
    color: WHITE,
  },
});
