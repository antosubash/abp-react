export const ListBlockFields = {
  items: {
    type: 'textarea' as const,
    label: 'Items (one per line)',
  },
  type: {
    type: 'select' as const,
    label: 'List type',
    options: [
      { label: 'Unordered (Bullets)', value: 'unordered' },
      { label: 'Ordered (Numbers)', value: 'ordered' },
      { label: 'Checklist', value: 'checklist' },
    ],
  },
  style: {
    type: 'select' as const,
    label: 'Style',
    options: [
      { label: 'Default', value: 'default' },
      { label: 'Minimal', value: 'minimal' },
      { label: 'Bordered', value: 'bordered' },
    ],
  },
  alignment: {
    type: 'select' as const,
    label: 'Alignment',
    options: [
      { label: 'Left', value: 'left' },
      { label: 'Center', value: 'center' },
      { label: 'Right', value: 'right' },
    ],
  },
  fontSize: {
    type: 'select' as const,
    label: 'Text size',
    options: [
      { label: 'Small', value: 'sm' },
      { label: 'Base', value: 'base' },
      { label: 'Large', value: 'lg' },
    ],
  },
  spacing: {
    type: 'select' as const,
    label: 'Space between items',
    options: [
      { label: 'Tight', value: 'tight' },
      { label: 'Normal', value: 'normal' },
      { label: 'Loose', value: 'loose' },
    ],
  },
  markerColor: {
    type: 'text' as const,
    label: 'Marker color (any CSS color; default follows the theme)',
  },
  textColor: {
    type: 'text' as const,
    label: 'Text color (any CSS color; default follows the theme)',
  },
  backgroundColor: {
    type: 'text' as const,
    label: 'Background color (any CSS color; default follows the theme)',
  },
  padding: {
    type: 'text' as const,
    label: 'Padding (CSS value)',
  },
  maxWidth: {
    type: 'select' as const,
    label: 'Max width',
    options: [
      { label: 'Small', value: 'sm' },
      { label: 'Medium', value: 'md' },
      { label: 'Large', value: 'lg' },
      { label: 'Extra Large', value: 'xl' },
      { label: 'Full', value: 'full' },
    ],
  },
} 