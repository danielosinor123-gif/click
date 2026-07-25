import { Image } from 'expo-image';
import { StyleSheet } from 'react-native';

type ClickLogoProps = {
  size?: number;
};

export function ClickLogo({ size = 56 }: ClickLogoProps) {
  return (
    <Image
      source={require('@/assets/images/logo.png')}
      style={[styles.logo, { width: size, height: size, borderRadius: size * 0.22 }]}
      contentFit="contain"
    />
  );
}

const styles = StyleSheet.create({
  logo: {
    alignSelf: 'center',
  },
});
