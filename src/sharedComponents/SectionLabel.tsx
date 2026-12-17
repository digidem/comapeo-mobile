import {type PropsWithChildren, type ReactNode} from 'react';
import {StyleSheet, View} from 'react-native';
import {LabelText} from './Text/LabelText';

export const SectionLabel = ({
  icon,
  children,
}: PropsWithChildren<{icon: ReactNode}>) => {
  return (
    <View style={styles.container}>
      {icon}
      <LabelText>{children}</LabelText>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
});
