<!-- Written by apps/docs/scripts/agent-skill.mjs from apps/docs/content/docs/3d/model-scene.mdx. Don't edit it here: run `pnpm skill`. -->

# ModelScene

Several 3D models in one view, each placed where it stands, named on a tag that follows it, and picked with a press, a tap or the keys.

Use a scene where where things stand matters: what's in a room, parts beside the machine they go in, a layout to check before it's built. Each model is named on a tag over it, and can be picked, to show what it is beside the scene. For one model to turn and look at, use [ModelViewer](model-viewer.md).

```tsx
import { ModelScene, type ModelSceneModel } from "@nuvui/3d";

// The models are in meters. A crate is drawn round its middle, so it's
// lifted by half its height to stand on the floor, and what stands on it
// is lifted by the whole.
const corner: ModelSceneModel[] = [
  {
    id: "chair",
    src: "/docs/models/chair.glb",
    label: "Oak chair",
    rotation: [0, 25, 0],
  },
  {
    id: "crate",
    src: "/docs/models/crate.gltf",
    label: "Pine crate",
    position: [0.65, 0.25, -0.1],
  },
  {
    id: "lamp",
    src: "/docs/models/lamp.glb",
    label: "Desk lamp",
    position: [0.6, 0.5, -0.2],
    rotation: [0, -120, 0],
  },
  {
    id: "vase",
    src: "/docs/models/vase.glb",
    label: "Vase",
    position: [-0.55, 0, -0.15],
  },
];

export default function Example() {
  return <ModelScene label="Reading corner" models={corner} />;
}
```

## Install

```sh
pnpm add @nuvui/3d three @react-three/fiber @nuvui/react
```

It needs React 19. [3D](index.md) covers that, the styles, and how the package keeps three out of the page until a model is shown.

## Import

```tsx
import { ModelScene } from "@nuvui/3d";
```

```tsx
<ModelScene
  label="Reading corner"
  models={[
    { id: "chair", src: "/models/chair.glb", label: "Oak chair" },
    { id: "lamp", src: "/models/lamp.glb", label: "Desk lamp", position: [0.6, 0, 0] },
  ]}
/>
```

`label` is the scene's name, read in place of the drawing. Each model has an `id`, which tells it from the others, a `src` as `ModelViewer` takes it, and its own `label`, which is written on its tag.

## Where each model stands

`position` is where a model's own origin goes, `rotation` is how far it's turned round x, y and z in degrees, and `scale` is how much larger it's drawn. All three are in the scene's units, which are the models' own: a model made in meters is placed in meters.

A model's origin is where whoever made it put it. One may stand on its origin, and another may be built round its middle, as the crate in the example above is: it's lifted by half its height to stand on the floor. Turning a model round y turns it on the floor.

The first view frames every model together, as `ModelViewer` frames one. A model added later, or moved, leaves the view where the person has turned it.

## Picking a model

A press or a tap on a model picks it, and so does its tag. A press on a tag also moves the view to the model, and frames it. The model that's picked has a frame drawn round it, and its tag is filled.

`selected` with `onSelectedChange` keeps which model is picked, by its `id`, or `null` for none. `defaultSelected` lets the scene keep it. Show what's picked beside the scene, as this example does, since a model says little to someone who can't see it.

```tsx
"use client";

import {
  ModelScene,
  type ModelSceneHandle,
  type ModelSceneModel,
} from "@nuvui/3d";
import { Button } from "@nuvui/react/button";
import { useRef, useState } from "react";

const stock: (ModelSceneModel & { price: string; sku: string })[] = [
  {
    id: "chair",
    src: "/docs/models/chair.glb",
    label: "Oak chair",
    rotation: [0, 25, 0],
    price: "€189",
    sku: "OC-1204",
  },
  {
    id: "crate",
    src: "/docs/models/crate.gltf",
    label: "Pine crate",
    position: [0.65, 0.25, -0.1],
    price: "€45",
    sku: "PC-0310",
  },
  {
    id: "lamp",
    src: "/docs/models/lamp.glb",
    label: "Desk lamp",
    position: [0.6, 0.5, -0.2],
    rotation: [0, -120, 0],
    price: "€72",
    sku: "DL-2207",
  },
  {
    id: "vase",
    src: "/docs/models/vase.glb",
    label: "Vase",
    position: [-0.55, 0, -0.15],
    price: "€38",
    sku: "VS-0915",
  },
];

export default function Example() {
  const [selected, setSelected] = useState<string | null>("lamp");
  const scene = useRef<ModelSceneHandle>(null);
  const item = stock.find((entry) => entry.id === selected);

  return (
    <div style={{ display: "grid", gap: 12, inlineSize: "100%" }}>
      <ModelScene
        label="Reading corner"
        models={stock}
        selected={selected}
        onSelectedChange={setSelected}
        handleRef={scene}
      />
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 8,
          alignItems: "center",
        }}
      >
        {/* Said again when the pick changes, for anyone who can't see the
            scene. */}
        <p aria-live="polite" style={{ margin: 0, flex: "1 1 12rem" }}>
          {item ? (
            <>
              <strong>{item.label}</strong>, {item.sku}, {item.price}
            </>
          ) : (
            "Nothing picked"
          )}
        </p>
        <Button
          intent="secondary"
          size="sm"
          disabled={!item}
          onClick={() => item && scene.current?.show(item.id)}
        >
          Show it
        </Button>
        <Button
          intent="secondary"
          size="sm"
          onClick={() => scene.current?.reset()}
        >
          Whole corner
        </Button>
      </div>
    </div>
  );
}
```

`handleRef` is given the scene's handle. `show(id)` moves the view to a model and frames it, and `reset()` goes back to the first view.

## Models in other units

A model in millimeters beside one in meters is scaled by 0.001. STL files are often in millimeters. Here the bracket and the gear, made to be printed, stand beside the pump at their own size.

```tsx
import { ModelScene, type ModelSceneModel } from "@nuvui/3d";

// The pump is in meters, and the bracket and the gear, made to be
// printed, are in millimeters. Scaled by 0.001 they're in meters too, and
// stand beside the pump at their own size.
const bench: ModelSceneModel[] = [
  {
    id: "pump",
    src: "/docs/models/pump.glb",
    label: "Pump",
    description: "On a plate 60 centimeters long",
  },
  {
    id: "bracket",
    src: "/docs/models/bracket.stl",
    label: "Bracket",
    description: "40 by 30 millimeters, to hold the pipe",
    position: [0.42, 0, 0.12],
    scale: 0.001,
  },
  {
    id: "gear",
    src: "/docs/models/gear.stl",
    label: "Gear",
    description: "50 millimeters across, for the motor",
    position: [0.42, 0, -0.16],
    scale: 0.001,
  },
];

export default function Example() {
  return (
    <ModelScene
      label="Pump with its spare parts"
      models={bench}
      camera={{ azimuth: 20, elevation: 30 }}
    />
  );
}
```

## Where the camera starts

`camera` says where the view starts, round every model together, as `ModelViewer`'s does round one: `azimuth` in degrees round from the front, `elevation` in degrees above the middle, and `distance` as a share of the distance the whole scene fits at. A new `camera` moves the view there, and Home and the reset button go back to it.

## Loading, and what it can't show

The models load side by side, and the scene says so over them, with a bar that fills while their sizes are known. The view is framed once every model has loaded or failed.

A model that can't be shown keeps its tag, dashed, and its name is read with "couldn't be shown" after it. The others are shown. `onError` is called with a `ModelViewerError` and the model's `id`. When none of them can be shown, or the browser can't draw WebGL, the scene says why in words, in its place, and `onError` has no `id`. The codes are those of [ModelViewer](model-viewer.md#loading-and-what-it-cant-show).

`onLoad` is called for each model with its `id` and what it's made of, as `ModelViewer`'s is.

## Your own things in the scene

Children are react-three-fiber elements, drawn with the models and in the scene's units, such as a floor under them. As in `ModelViewer`, what they show is drawn and not read, so say it in words as well.

## Colors

An STL is drawn in `--nuv-model-scene-model`, the theme's primary color unless it's set, and the light from below is `--nuv-model-scene-ground`, the theme's muted color. The frame round the model that's picked is `--nuv-model-scene-outline`, the theme's ring color. All three are read again when the theme changes. A glTF keeps its own materials.

## Props

| Prop | Type | Default | What it's for |
| --- | --- | --- | --- |
| `models` (required) | `readonly ModelSceneModel[]` |  | The models, and where each one stands. |
| `label` (required) | `string` |  | What the scene is, such as "Reading corner". It's the scene's name, read in place of the drawing. |
| `description` | `string` |  | A longer description of the scene, read after its name. |
| `poster` | `string` |  | The address of a picture of the scene, shown while it loads, and in its place when it can't be drawn. |
| `camera` | `ModelViewerCamera` |  | Where the camera starts, round every model together. Changing it moves the camera there. |
| `decoders` | `ModelDecoders` |  | The decoders for compressed glTF, for every model in the scene. |
| `selected` | `string \| null` |  | The id of the model that's picked, when you keep it. `null` is none. |
| `defaultSelected` | `string \| null` |  | The model picked to begin with, when the scene keeps it. |
| `onSelectedChange` | `((id: string \| null) => void)` |  | Called when a model is picked, with its id, or `null` when none is. |
| `interactive` | `boolean` | `true` | Whether the view can be turned and zoomed, by pointer, finger, keys and buttons. The models can still be picked. |
| `controls` | `boolean` | `true` | The buttons to zoom and to go back to the first view. |
| `autoRotate` | `boolean` | `false` | Turns the view slowly until it's touched. Not for anyone who asked for less motion, and not while it's out of view or the tab is hidden. |
| `onLoad` | `((id: string, info: ModelInfo) => void)` |  | Called when a model has loaded, with its id and what it's made of. |
| `onError` | `((error: ModelViewerError, id?: string) => void)` |  | Called when a model can't be shown, with why and its id, or with no id when the scene can't be drawn at all. |
| `labels` | `Partial<ModelSceneLabels>` |  | The scene's own words, for another language. |
| `handleRef` | `Ref<ModelSceneHandle>` |  | Given the scene's handle, to show a model or reset the view from outside it. |
| `children` | `ReactNode` |  | react-three-fiber elements, drawn in the scene in its units, such as a floor under the models. |

It's a `div`, and takes what a `div` takes, including `ref`, `className` and `style`.

### models

| Prop | Type | Default | What it's for |
| --- | --- | --- | --- |
| `id` (required) | `string` |  | Tells the model from the others. It's what `selected` holds. |
| `src` (required) | `string \| File \| readonly File[] \| URL` |  | The model: the address of a `.glb`, `.gltf` or `.stl` file, or files the person picked, as `ModelViewer` takes it. |
| `format` | `"glb" \| "gltf" \| "stl"` |  | The format, for an address or a file whose name doesn't say. |
| `label` (required) | `string` |  | What the model is, such as "Oak chair". It's written on its tag, and read as the tag's name. |
| `description` | `string` |  | A longer description, read after its name on its tag. |
| `position` | `ModelSceneVector` | `[0, 0, 0]` | Where the model's own origin goes, in the scene's units, which are the models' own. |
| `rotation` | `ModelSceneVector` | `[0, 0, 0]` | How far it's turned round x, y and z, in degrees. Turning round y turns it on the floor. |
| `scale` | `number \| ModelSceneVector` | `1` | How much larger it's drawn, as one number or one for each axis. A model in millimeters is drawn beside one in meters at 0.001. |

### handleRef

| Prop | Type | Default | What it's for |
| --- | --- | --- | --- |
| `show` (required) | `(id: string) => void` |  | Moves the view to the model, and frames it. |
| `reset` (required) | `() => void` |  | Goes back to the first view, with every model in it. |

## Translation

`labels` takes the scene's own words: the buttons' names, how to use the keys on the scene and on the tags, the name of the list of tags, what's said after a model that couldn't be shown, what's said while the models load, and each error. The scene's name is its `label`, and each model's is its own.

| Prop | Type | Default | What it's for |
| --- | --- | --- | --- |
| `roleDescription` (required) | `string` |  | Said with the scene's name, in place of "image". |
| `models` (required) | `string` |  | The name of the list of the models' tags. |
| `tagKeys` (required) | `string` |  | How to use the tags from the keyboard, said when one has the focus. |
| `unavailable` (required) | `string` |  | Said after a model's name when it couldn't be shown. |
| `loading` (required) | `string` |  | Shown and said while the models are on their way. |
| `keys` (required) | `string` |  | How to turn it from the keyboard, said when it has the focus. |
| `controls` (required) | `string` |  | The name of the group of buttons. |
| `zoomIn` (required) | `string` |  |  |
| `zoomOut` (required) | `string` |  |  |
| `reset` (required) | `string` |  | The name of the button that goes back to the first view. |
| `progress` (required) | `(percent: number) => string` |  | The loading bar's value, from 0 to 100. |
| `errorWebgl` (required) | `string` |  |  |
| `errorNetwork` (required) | `string` |  |  |
| `errorFormat` (required) | `string` |  |  |
| `errorParse` (required) | `string` |  |  |
| `errorMissingFiles` (required) | `(names: string[]) => string` |  | The names of the files a picked glTF names that weren't picked with it. |
| `errorDraco` (required) | `string` |  |  |
| `errorMeshopt` (required) | `string` |  |  |
| `errorKtx2` (required) | `string` |  |  |
| `errorContextLost` (required) | `string` |  | The browser took the drawing away and hasn't given it back. |

## Accessibility

The scene has two stops in the Tab order: the scene itself, where the keys turn the view, and the tags, where they go from model to model.

| Key | What it does |
| --- | --- |
| <kbd>Tab</kbd> | Goes to the scene, then to the tags, then to the buttons. |
| <kbd>←</kbd> <kbd>→</kbd> <kbd>↑</kbd> <kbd>↓</kbd> | On the scene, turn the view, as in `ModelViewer`. On a tag, go to the model before or after it, in the order of `models`. |
| <kbd>Shift</kbd> with an arrow | On the scene, turns the view 45 degrees. |
| <kbd>+</kbd> <kbd>−</kbd> | On the scene, zoom in and out. |
| <kbd>Home</kbd> | On the scene, goes back to the first view. On a tag, goes to the first model. |
| <kbd>End</kbd> | On a tag, goes to the last model. |
| <kbd>Enter</kbd> <kbd>Space</kbd> | On a tag, picks its model and shows it. |
| <kbd>Esc</kbd> | On a tag, leaves no model picked. |

The tags are in the order of `models`, and not of where they stand on the screen, which changes as the view turns. Put the models in an order that reads well.

### What the component handles

- The scene is an image with a name, `label`, and "3D scene" said with it. The canvas is hidden from screen readers.
- The tags are a list box named "Models in the scene", and each tag is an option named by its model's `label`, with its `description` after it. The tag of the model that's picked is selected, and one that couldn't be shown says so and can't be picked.
- How to use the keys is read on the scene and on the tags.
- A tag stands over its model and follows it as the view turns. One whose model is out of view is hidden, and is shown in the scene's corner while it has the focus, so the keys never reach something that can't be seen. One that the zoom and reset buttons would cover stands beside them instead, so it can still be pressed.
- A press on a tag takes over a finger's width on a touch screen.
- The wheel zooms only while the scene has the focus. One finger turns the view and two zoom.
- Going to a model glides there, and jumps for anyone who asked for less motion. The view doesn't turn by itself for them either.
- Where the browser forces its own colors, the tags, the buttons, the focus ring and the words are drawn in them.

### What you need to handle

- Give the scene a `label` that says what it is, and each model one that says what it is: "Oak chair", and not "Model 1".
- Say what's picked beside the scene, and what matters about each model, in words.
- Keep models apart, so their tags don't cover each other. A tag isn't hidden when another model stands in front of its own.
- Keep it smaller than the screen on a phone, so a finger can scroll the page past it.

## On small screens

The scene is as wide as the room it's given, and `--nuv-model-scene-height` is how tall. A finger on it turns the view and doesn't scroll the page, so leave room around it. On a narrow screen there's less room for the tags, so fewer models, further apart, read better.

## CSS variables

Set any of these on a `ModelScene`, or on anything around it. The three colors under [Colors](#colors) are read by the scene and set the same way.

```css
.showroom {
  --nuv-model-scene-height: 32rem;
  --nuv-model-scene-outline: var(--color-success);
}
```

| Variable | Default | What it sets |
| --- | --- | --- |
| `--nuv-model-scene-height` | `28rem` | Height of the scene. |
| `--nuv-model-scene-border` | `var(--color-border)` | Color of the scene's border. |
| `--nuv-model-scene-radius` | `var(--radius-lg)` | Corner radius of the scene. |
| `--nuv-model-scene-bg` | `transparent` | What's behind the models. Clear, so the scene takes the color of what it's on. |
| `--nuv-model-scene-tag-border` | `var(--color-border)` | Color of a tag's border. |
| `--nuv-model-scene-tag-bg` | `var(--color-popover)` | Background of a tag. |
| `--nuv-model-scene-tag-fg` | `var(--color-popover-foreground)` | Color of a tag's words. |
| `--nuv-model-scene-tag-selected-bg` | `var(--color-primary)` | Background of the tag of the model that's picked. |
| `--nuv-model-scene-tag-selected-fg` | `var(--color-primary-foreground)` | Color of the words on the tag of the model that's picked. |
| `--nuv-model-scene-note-bg` | `var(--color-popover)` | Background of the words and the bar shown while the models load. |
| `--nuv-model-scene-note-fg` | `var(--color-popover-foreground)` | Color of the words shown while the models load. |
| `--nuv-model-scene-error-bg` | `var(--color-muted)` | Background of what's said when no model can be shown. |
| `--nuv-model-scene-error-fg` | `var(--color-foreground)` | Color of what's said when no model can be shown. |
| `--nuv-model-scene-controls-offset` | `calc(var(--spacing) * 2)` | Room between the buttons and the scene's corner. |

## Classes

| Class | What it's on |
| --- | --- |
| `.nuv-model-scene` | ModelScene |
| `.nuv-model-scene__canvas` | The canvas the models are drawn on |
| `.nuv-model-scene__control` | Each button |
| `.nuv-model-scene__controls` | The group of buttons |
| `.nuv-model-scene__error` | What's said when no model can be shown |
| `.nuv-model-scene__error--over` | The same, as a band at the foot of a poster |
| `.nuv-model-scene__hidden` | Words that are read and not shown |
| `.nuv-model-scene__loading` | The words and the bar while the models load |
| `.nuv-model-scene__note` | The words while the models load |
| `.nuv-model-scene__poster` | The poster |
| `.nuv-model-scene__stage` | What has the name and takes the keys, with the canvas in it |
| `.nuv-model-scene__tag` | A model's tag, placed over it |
| `.nuv-model-scene__tag-name` | The name on a tag, cut short when it's long |
| `.nuv-model-scene__tags` | The list of tags, over the drawing |
