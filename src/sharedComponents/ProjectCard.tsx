import {type ReactNode} from 'react';
import {StyleSheet, View} from 'react-native';

import {ColorCard} from './ColorCard';
import {HeaderText} from './Text/HeaderText';
import {DEFAULT_PROJECT_COLOR} from '../constants';
import {BLACK} from '../lib/styles';

const HIGHLIGHT_BORDER_WIDTH = 2;

export function ProjectCard({
  projectName,
  color,
  borderColor,
  children,
}: {
  projectName: string;
  color?: string;
  borderColor?: string;
  children?: ReactNode;
}) {
  return (
    <View style={styles.wrapper}>
      <ColorCard
        backgroundColor={color || DEFAULT_PROJECT_COLOR}
        borderColor={borderColor}
        borderWidth={borderColor ? HIGHLIGHT_BORDER_WIDTH : undefined}>
        <View style={styles.content}>
          <HeaderText variant="header2" style={styles.name}>
            {projectName}
          </HeaderText>
          {children}
        </View>
      </ColorCard>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignSelf: 'stretch',
  },
  content: {
    padding: 20,
    gap: 5,
  },
  name: {
    color: BLACK,
  },
});
