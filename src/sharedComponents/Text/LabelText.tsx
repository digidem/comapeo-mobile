import {type PropsWithChildren} from 'react';
import {StyleSheet} from 'react-native';
import {BodyText} from './BodyText';

/**
 * Small uppercase label, used for date stamps and section headings.
 */
export const LabelText = ({children}: PropsWithChildren) => {
  return (
    <BodyText variant="tinyMeta" weight={500} style={styles.label}>
      {children}
    </BodyText>
  );
};

const styles = StyleSheet.create({
  label: {
    textTransform: 'uppercase',
    letterSpacing: 0.36,
  },
});
