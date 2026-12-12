# Hero

A full-width opening section for Puck pages: a title, a line of copy and up to two calls to action, over a solid color, a gradient or a picture.

The block is built on nuvui. The calls to action are nuvui `Button`s rendered as links (`<Button asChild><a href>`), and the look lives in `hero.css` as BEM classes (`.puck-hero`, `.puck-hero__title`, ...) that read the app's theme tokens, so the block follows light and dark mode and the brand.

## Presets

A preset sets the colors, the gradient and the button styles the editor didn't change.

| Preset | Look |
| --- | --- |
| `default` | Aurora: violet, magenta and cyan light over the page color, with a faint grid. Follows light and dark mode. |
| `modern-gradient` | A band in the brand gradient. |
| `dark-professional` | Always dark (`data-theme="dark"` on the section), with a soft violet glow. |
| `light-clean` | Always light (`data-theme="light"`). |
| `bold-bright` | A warm band from the danger to the warning color. |
| `minimal` | The muted surface, outline buttons. |

Colors typed into the fields (`backgroundColor`, `textColor`, `gradientColors`, `backgroundOverlay`) are content and are applied as they are, any CSS color included, such as `var(--color-primary)`. A stored value equal to one of the old built-in defaults (`#0f172a`, `#ffffff`, `#667eea, #764ba2, #f093fb`, ...) counts as "not set", so pages saved before the theme existed pick up the preset's theme colors.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `preset` | `'default' \| 'modern-gradient' \| 'dark-professional' \| 'light-clean' \| 'bold-bright' \| 'minimal'` | `'default'` | The look |
| `title` | `string` | | The heading (an `h1`) |
| `subtitle` | `string` | | The line under it |
| `backgroundColor` | `string` | preset | Background without a gradient |
| `backgroundImage` | `string` | `''` | Picture behind the content, with a scrim so the copy stays readable |
| `backgroundOverlay` | `string` | preset | Color laid over the picture or gradient |
| `textColor` | `string` | preset | Text color |
| `showButton` | `boolean` | `true` | Show the primary call to action |
| `buttonText` / `buttonLink` | `string` | `'Get Started'` / `'#'` | Its label and address |
| `buttonStyle` | `'primary' \| 'secondary' \| 'outline' \| 'ghost'` | preset | Its style |
| `showSecondaryButton` | `boolean` | `true` | Show the second call to action |
| `secondaryButtonText` / `secondaryButtonLink` | `string` | `'Learn More'` / `'#'` | Its label and address |
| `secondaryButtonStyle` | `'primary' \| 'secondary' \| 'outline' \| 'ghost'` | preset | Its style |
| `alignment` | `'left' \| 'center' \| 'right'` | `'center'` | Where the content sits |
| `minHeight` | `string` | `'600px'` | Least height |
| `padding` | `string` | `'100px 24px'` | Space around the content |
| `titleSize` | `'small' \| 'medium' \| 'large' \| 'xl'` | `'xl'` | Fluid title size, set in `--font-display` |
| `subtitleSize` | `'small' \| 'medium' \| 'large'` | `'large'` | Fluid subtitle size |
| `showGradient` | `boolean` | preset | Use the gradient background |
| `gradientDirection` | `'to-r' \| 'to-l' \| 'to-t' \| 'to-b' \| 'to-tr' \| 'to-tl' \| 'to-br' \| 'to-bl'` | preset | Gradient direction |
| `gradientColors` | `string` | preset | Comma-separated colors of the gradient |
| `animation` | `'none' \| 'fade-in' \| 'slide-up' \| 'slide-down'` | `'fade-in'` | Entrance of the content, only when the visitor allows motion |
| `borderRadius` | `string` | `'0px'` | Corner radius |
| `shadow` | `'none' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | preset | Shadow, from the theme's shadow tokens |

## Examples

```tsx
<Hero title="Ship faster" subtitle="Everything your team needs." />

<Hero
  preset="modern-gradient"
  title="Modern and vibrant"
  secondaryButtonStyle="outline"
  animation="slide-up"
/>

<Hero
  title="Over a picture"
  backgroundImage="https://example.com/cover.jpg"
  alignment="left"
  borderRadius="24px"
/>

<Hero
  title="Your own colors"
  backgroundColor="var(--color-primary)"
  textColor="var(--color-primary-foreground)"
  showGradient={false}
/>
```

## Accessibility

- The section is named by its title (`aria-labelledby`).
- The calls to action are real links, so they can be opened in a new tab and are announced as links.
- Animations run only inside `prefers-reduced-motion: no-preference`.
- On phones the calls to action stack and fill the width, with 44 pixel touch targets from nuvui.
