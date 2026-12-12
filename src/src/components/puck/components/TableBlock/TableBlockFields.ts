export const TableBlockFields = {
  data: {
    type: 'textarea' as const,
    label: 'Rows (one row per line, commas between cells)',
  },
  headers: {
    type: 'text' as const,
    label: 'Column headings (comma-separated)',
  },
  style: {
    type: 'select' as const,
    label: 'Table style',
    options: [
      { label: 'Default', value: 'default' },
      { label: 'Striped', value: 'striped' },
      { label: 'Bordered', value: 'bordered' },
      { label: 'Minimal', value: 'minimal' },
    ],
  },
  alignment: {
    type: 'select' as const,
    label: 'Text alignment',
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
  padding: {
    type: 'text' as const,
    label: 'Cell padding (CSS value, e.g. 12px or 8px 16px)',
  },
  borderColor: {
    type: 'text' as const,
    label: 'Line color (any CSS color; default follows the theme)',
  },
  headerBackgroundColor: {
    type: 'text' as const,
    label: 'Heading background (any CSS color; default follows the theme)',
  },
  headerTextColor: {
    type: 'text' as const,
    label: 'Heading text color (any CSS color; default follows the theme)',
  },
  rowBackgroundColor: {
    type: 'text' as const,
    label: 'Row background (any CSS color; default follows the theme)',
  },
  rowTextColor: {
    type: 'text' as const,
    label: 'Row text color (any CSS color; default follows the theme)',
  },
  stripedRowColor: {
    type: 'text' as const,
    label: 'Stripe color (any CSS color; default follows the theme)',
  },
} 