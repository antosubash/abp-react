export const QuoteBlockFields = {
  quote: {
    type: 'textarea' as const,
    label: 'Quote',
  },
  author: {
    type: 'text' as const,
    label: 'Author',
  },
  source: {
    type: 'text' as const,
    label: 'Source (book, talk, article...)',
  },
  style: {
    type: 'select' as const,
    label: 'Style',
    options: [
      { label: 'Default', value: 'default' },
      { label: 'Large', value: 'large' },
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
      { label: 'Extra Large', value: 'xl' },
      { label: '2XL', value: '2xl' },
      { label: '3XL', value: '3xl' },
    ],
  },
  fontWeight: {
    type: 'select' as const,
    label: 'Text weight',
    options: [
      { label: 'Normal', value: 'normal' },
      { label: 'Medium', value: 'medium' },
      { label: 'Semibold', value: 'semibold' },
      { label: 'Bold', value: 'bold' },
    ],
  },
  color: {
    type: 'text' as const,
    label: 'Text color (any CSS color; default follows the theme)',
  },
  backgroundColor: {
    type: 'text' as const,
    label: 'Background color (any CSS color; default follows the theme)',
  },
  borderColor: {
    type: 'text' as const,
    label: 'Accent color (any CSS color; default is the brand color)',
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