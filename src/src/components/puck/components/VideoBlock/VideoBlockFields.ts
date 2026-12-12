export const VideoBlockFields = {
  src: {
    type: 'text' as const,
    label: 'Video URL (file), or YouTube / Vimeo id or link',
  },
  type: {
    type: 'select' as const,
    label: 'Source',
    options: [
      { label: 'Video File', value: 'video' },
      { label: 'YouTube', value: 'youtube' },
      { label: 'Vimeo', value: 'vimeo' },
    ],
  },
  width: {
    type: 'text' as const,
    label: 'Width (CSS value, e.g. 100%)',
  },
  height: {
    type: 'text' as const,
    label: 'Height (CSS value; 400px keeps a responsive 16:9 frame)',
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
  autoplay: {
    type: 'radio' as const,
    label: 'Autoplay',
    options: [
      { label: 'Yes', value: true },
      { label: 'No', value: false },
    ],
  },
  controls: {
    type: 'radio' as const,
    label: 'Show controls',
    options: [
      { label: 'Yes', value: true },
      { label: 'No', value: false },
    ],
  },
  loop: {
    type: 'radio' as const,
    label: 'Loop',
    options: [
      { label: 'Yes', value: true },
      { label: 'No', value: false },
    ],
  },
  muted: {
    type: 'radio' as const,
    label: 'Muted',
    options: [
      { label: 'Yes', value: true },
      { label: 'No', value: false },
    ],
  },
  poster: {
    type: 'text' as const,
    label: 'Poster image URL (video files)',
  },
  padding: {
    type: 'text' as const,
    label: 'Padding (CSS value)',
  },
} 