export const Brand = {
  yellow: '#FFD700',
  yellowDark: '#E6C200',
  white: '#FFFFFF',
  black: '#111111',
  gray: '#6B7280',
  grayLight: '#9CA3AF',
  grayDark: '#374151',
  lightGray: '#F3F4F6',
  border: '#E5E7EB',
  borderFocus: '#D1D5DB',
  danger: '#DC2626',
  dangerLight: '#FEF2F2',
  dangerBorder: '#FCA5A5',
  success: '#16A34A',
  successLight: '#F0FDF4',
  successBorder: '#86EFAC',
  overlay: 'rgba(0,0,0,0.4)',
} as const;

export const Shadow = {
  sm: {
    shadowColor: Brand.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: Brand.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  lg: {
    shadowColor: Brand.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
} as const;
