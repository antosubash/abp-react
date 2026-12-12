import type { Preview } from '@storybook/nextjs-vite'
import '@nuvui/react/styles.css'
import '@nuvui/table/styles.css'
import '@nuvui/backgrounds/styles.css'
import '../src/app/globals.css'
import './preview.css'

type Theme = 'light' | 'dark'

const preview: Preview = {
  parameters: {
    a11y: {
      config: {
        rules: [
          {
            id: 'color-contrast',
            enabled: true,
          },
        ],
      },

      options: {
        runOnly: {
          type: 'tag',
          values: ['wcag2a', 'wcag2aa'],
        },
      },

      // 'todo' - show a11y violations in the test UI only
      // 'error' - fail CI on a11y violations
      // 'off' - skip a11y checks entirely
      test: 'todo',
    },
    docs: {
      toc: true,
    },
    // Note: Default story is set via URL parameter when starting Storybook
    // Use: npm run storybook -- --initial-story=introduction-welcome--welcome
  },
  globalTypes: {
    theme: {
      description: 'Light or dark theme (sets data-theme on <html>, as the app does)',
      toolbar: {
        title: 'Theme',
        icon: 'circlehollow',
        items: [
          { value: 'light', title: 'Light', icon: 'sun' },
          { value: 'dark', title: 'Dark', icon: 'moon' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: 'light',
  },
  decorators: [
    // nuvui and the app's tokens switch on data-theme on <html>: there's no provider.
    (Story, context) => {
      const theme: Theme = context.globals.theme === 'dark' ? 'dark' : 'light'
      if (typeof document !== 'undefined') {
        document.documentElement.setAttribute('data-theme', theme)
        document.documentElement.style.colorScheme = theme
      }
      return Story()
    },
  ],
}

export default preview
