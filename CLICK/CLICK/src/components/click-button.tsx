import { Pressable, StyleSheet, Text } from 'react-native';

import { Brand } from '@/constants/brand';

type ClickButtonProps = {
  count: number;
  active: boolean;
  onPress: () => void;
  disabled?: boolean;
};

export function ClickButton({ count, active, onPress, disabled }: ClickButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        active && styles.active,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}>
      <Text style={[styles.icon, active && styles.activeIcon]}>👆</Text>
      <Text style={[styles.count, active && styles.activeText]}>{count}</Text>
      <Text style={[styles.label, active && styles.activeText]}>Click</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Brand.lightGray,
    alignSelf: 'flex-start',
  },
  active: {
    backgroundColor: Brand.yellow,
  },
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.95 }],
  },
  disabled: {
    opacity: 0.4,
  },
  icon: {
    fontSize: 14,
  },
  activeIcon: {
    fontSize: 14,
  },
  count: {
    fontSize: 14,
    fontWeight: '800',
    color: Brand.black,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: Brand.gray,
  },
  activeText: {
    color: Brand.black,
  },
});
