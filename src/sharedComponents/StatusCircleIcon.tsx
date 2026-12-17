import {type ComponentProps} from 'react';
import {StyleSheet, View} from 'react-native';
import MaterialIcon from '@react-native-vector-icons/material-icons';
import {NEW_DARK_GREY, VERY_LIGHT_GREY, WHITE} from '../lib/styles';

type MaterialIconName = ComponentProps<typeof MaterialIcon>['name'];

export type CircleIcon = {
  name: MaterialIconName;
  color?: string;
  rotateDegrees?: number;
};

export type CircleBadge = {
  color: string;
  name?: MaterialIconName;
};

const DEFAULT_SIZE = 80;
const BADGE_SIZE_RATIO = 0.375;
const ICON_SIZE_RATIO = 0.625;
const BADGE_ICON_SIZE_RATIO = 0.75;
const BADGE_OVERHANG = 5;

export function StatusCircleIcon({
  icon,
  badge,
  size = DEFAULT_SIZE,
}: {
  icon: CircleIcon;
  badge: CircleBadge;
  size?: number;
}) {
  const badgeSize = Math.round(size * BADGE_SIZE_RATIO);

  return (
    <View
      style={[
        styles.circle,
        {width: size, height: size, borderRadius: size / 2},
      ]}>
      <MaterialIcon
        name={icon.name}
        size={Math.round(size * ICON_SIZE_RATIO)}
        color={icon.color || NEW_DARK_GREY}
        style={
          icon.rotateDegrees
            ? {transform: [{rotate: `${icon.rotateDegrees}deg`}]}
            : undefined
        }
      />
      <View
        style={[
          styles.badge,
          {
            width: badgeSize,
            height: badgeSize,
            borderRadius: badgeSize / 2,
            backgroundColor: badge.color,
          },
        ]}>
        {badge.name ? (
          <MaterialIcon
            name={badge.name}
            size={badgeSize * BADGE_ICON_SIZE_RATIO}
            color={WHITE}
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    backgroundColor: VERY_LIGHT_GREY,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    right: -BADGE_OVERHANG,
    bottom: -BADGE_OVERHANG,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
