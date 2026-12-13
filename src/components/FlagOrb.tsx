import React, { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { Icon } from './Icon';

type FlagOrbProps = { uri: string; size: number; ringColor?: string };

/** A flag cropped to a circle. Falls back to an icon if the image fails. */
export function FlagOrb({ uri, size, ringColor = 'rgba(255,255,255,0.55)' }: FlagOrbProps) {
  const [failed, setFailed] = useState(false);
  const shape = { width: size, height: size, borderRadius: size / 2 };

  return (
    <View style={[styles.ring, shape, { borderColor: ringColor }]}>
      {failed ? (
        <View style={[styles.fallback, shape]}>
          <Icon name="flag" size={size * 0.4} color="#FFFFFF" />
        </View>
      ) : (
        <Image
          source={{ uri }}
          style={shape}
          resizeMode="cover"
          onError={() => setFailed(true)}
          accessibilityIgnoresInvertColors
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  ring: { borderWidth: 3, overflow: 'hidden' },
  fallback: { backgroundColor: 'rgba(0,0,0,0.25)', alignItems: 'center', justifyContent: 'center' },
});
