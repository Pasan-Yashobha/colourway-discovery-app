import React from 'react';
import { Feather } from '@react-native-vector-icons/feather/static';

export type IconName = React.ComponentProps<typeof Feather>['name'];

type IconProps = { name: IconName; size?: number; color: string };

/** Feather is the only icon set in the app (assignment requirement). */
export function Icon({ name, size = 20, color }: IconProps) {
  return <Feather name={name} size={size} color={color} />;
}
