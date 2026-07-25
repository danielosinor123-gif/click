import { forwardRef, type ComponentRef } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type PressableProps,
  type ViewStyle,
} from 'react-native';

import { Brand, Shadow } from '@/constants/brand';

type ButtonProps = Omit<PressableProps, 'style'> & {
  label: string;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  loading?: boolean;
  style?: ViewStyle;
  size?: 'sm' | 'md';
};

export const Button = forwardRef<ComponentRef<typeof Pressable>, ButtonProps>(
  function Button(
    { label, variant = 'primary', loading, disabled, style, size = 'md', ...rest },
    ref
  ) {
    const isDisabled = disabled || loading;

    return (
      <Pressable
        ref={ref}
        style={({ pressed }) => [
          styles.base,
          size === 'sm' && styles.sm,
          variant === 'primary' && styles.primary,
          variant === 'secondary' && styles.secondary,
          variant === 'ghost' && styles.ghost,
          variant === 'danger' && styles.danger,
          pressed && !isDisabled && styles.pressed,
          isDisabled && styles.disabled,
          style,
        ]}
        disabled={isDisabled}
        {...rest}>
        {loading ? (
          <ActivityIndicator
            color={variant === 'primary' ? Brand.black : variant === 'secondary' ? Brand.white : Brand.gray}
            size="small"
          />
        ) : (
          <Text
            style={[
              styles.label,
              size === 'sm' && styles.smLabel,
              variant === 'primary' && styles.primaryLabel,
              variant === 'secondary' && styles.secondaryLabel,
              variant === 'ghost' && styles.ghostLabel,
              variant === 'danger' && styles.dangerLabel,
            ]}>
            {label}
          </Text>
        )}
      </Pressable>
    );
  }
);

const styles = StyleSheet.create({
  base: {
    borderRadius: 14,
    paddingVertical: 15,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
    flexDirection: 'row',
    gap: 8,
  },
  sm: {
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 16,
    minHeight: 40,
  },
  primary: {
    backgroundColor: Brand.yellow,
    ...Shadow.sm,
  },
  secondary: {
    backgroundColor: Brand.black,
    ...Shadow.sm,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  danger: {
    backgroundColor: Brand.danger,
    ...Shadow.sm,
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.98 }],
  },
  disabled: {
    opacity: 0.45,
  },
  label: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  smLabel: {
    fontSize: 14,
  },
  primaryLabel: {
    color: Brand.black,
  },
  secondaryLabel: {
    color: Brand.white,
  },
  ghostLabel: {
    color: Brand.gray,
    fontWeight: '600',
  },
  dangerLabel: {
    color: Brand.white,
  },
});
