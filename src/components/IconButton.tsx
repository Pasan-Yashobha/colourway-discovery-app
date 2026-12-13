import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Icon, type IconName } from './Icon';
import { MIN_TOUCH } from '@/theme';

type IconButtonProps = {
  icon: IconName;
  label: string;
  onPress: () => void;
  color: string;
  background?: string;
  selected?: boolean;
  testID?: string;
};

/** A small icon inside a 48 x 48 touch target. */
export function IconButton({
  icon,
  label,
  onPress,
  color,
  background = 'transparent',
  selected,
  testID,
}: IconButtonProps) {
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={selected === undefined ? undefined : { selected }}
      style={({ pressed }) => [
        styles.target,
        { backgroundColor: background },
        pressed && styles.pressed,
      ]}>
      <Icon name={icon} size={22} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  target: {
    width: MIN_TOUCH,
    height: MIN_TOUCH,
    borderRadius: MIN_TOUCH / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.8, transform: [{ scale: 0.96 }] },
});
