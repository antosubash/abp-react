export const SpacerBlockFields = {
  height: {
    type: 'text' as const,
    label: 'Height (CSS length, e.g. 40px)',
  },
  backgroundColor: {
    type: 'text' as const,
    label: 'Background color (any CSS color)',
  },
  borderTop: {
    type: 'text' as const,
    label: 'Top line (CSS border, e.g. 1px solid var(--color-border))',
  },
  borderBottom: {
    type: 'text' as const,
    label: 'Bottom line (CSS border)',
  },
} 