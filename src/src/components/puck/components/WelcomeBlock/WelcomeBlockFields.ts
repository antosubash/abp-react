export const WelcomeBlockFields = {
  title: {
    type: 'text' as const,
    label: 'Title',
  },
  description: {
    type: 'textarea' as const,
    label: 'Description',
  },
  showTips: {
    type: 'select' as const,
    label: 'Show getting-started steps',
    options: [
      { label: 'Yes', value: true },
      { label: 'No', value: false },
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
  backgroundColor: {
    type: 'text' as const,
    label: 'Background color (any CSS color; default is the brand aurora)',
  },
  textColor: {
    type: 'text' as const,
    label: 'Text color (any CSS color; default follows the theme)',
  },
  padding: {
    type: 'text' as const,
    label: 'Padding (CSS value)',
  },
  borderRadius: {
    type: 'text' as const,
    label: 'Corner radius (CSS value)',
  },
}
