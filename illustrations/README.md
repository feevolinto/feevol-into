# Illustrations

Original SVG drawn for this site by the Design Engineer. Flat shapes, no outlines, hard shadows at 135° with no blur, gradients only in the sky, amber as the one warm colour.

## Rules for every illustration

- **Server Components.** None has state or effects, so none adds client JavaScript. A Client Component may still import one.
- **Themes.** Every colour is a CSS variable (`--sky-top`, `--brand`, `--shadow`, `--accent`, and the `--illo-*` set in `styles/globals.css`). One file serves dawn and night and follows `data-theme` with no flash.
- **Accessibility.** Decorative by default: `aria-hidden="true"`. Pass `title="…"` (from `content/`) to make one an image with that accessible name. `CabinWindow` is always decorative.
- **Animating.** Only `transform` and `opacity`. Parts that move are their own elements, marked `data-layer="…"` or `data-part="…"`, and most also take a class name prop. Do not put a CSS `transform` on an element that already has a `transform` attribute; the notes below say where that applies.
- **Hard shadows** use `--shadow` at `--illo-shadow-opacity` (stronger at night).

## Skyline

```tsx
import { Skyline } from "@/illustrations/Skyline";

<Skyline className="size-full" />;
```

- **viewBox** `0 0 1440 810` (16:9). Default `preserveAspectRatio="xMidYMax slice"`: it covers its box and stays anchored to the ground. Give the SVG a size (`size-full` in a sized parent).
- **Props:** `title`, `className`, `preserveAspectRatio`, `layerClassName` (a class per layer, for example `{ far: styles.far }`).
- **Layers**, back to front, each a `<g data-layer="…">`: `sky`, `stars`, `orb`, `clouds`, `far`, `mid`, `near`. Exported as `SKYLINE_LAYERS`.
- **Parallax:** every layer, including the sky, runs 200 units past the left and right edges, so a horizontal shift up to that far shows no gap. Buildings reach the bottom edge; shift layers sideways, or down only.
- **Calm space:** nothing but sky, clouds and the orb above y = 390 (the top 48%). The motto goes there.
- **Themes:** dawn has an amber sun and pale windows. Night has a pale moon, stars, and amber windows.
- **Weight:** about 13 KB of markup before compression.

## CabinWindow

```tsx
import { CabinWindow } from "@/illustrations/CabinWindow";

<div className="h-dvh w-full">
  <CabinWindow>
    <Skyline className="size-full" />
  </CabinWindow>
</div>;
```

- HTML with two small SVGs, not one SVG: the view through the pane is ordinary content passed as `children`.
- **Size:** it fills its parent, and the parent must have a definite width and height (it uses container query units).
- **Pane:** a 3:4 pill, centred, `max(32cqw, 24cqh)` wide. It is therefore always at least 32% of the container in both directions, so **scaling the whole component 3.2× about its centre makes the view cover the container**. That is the intro's zoom: animate the root from `scale(3.2)` to `scale(1)` with `transform-origin: center`.
- **Props:** `children` (the view, clipped to the pill), `className`.
- **Parts** (`data-part`): `wall-panel` (the lower band), `window` (frame and pane together), `frame` (frame and its long shadow), `frame-shadow`, `view` (the clipped box holding `children`), `glass` (the inner edge shadow, above the view).
- To move the view on its own, animate what you pass as `children`, or `[data-part="view"]`'s child. Do not transform `[data-part="window"]`; it is centred with auto margins and has no transform, so it is safe to scale if you need to, but the 3.2× guarantee is for the root.

## PlaneExterior

```tsx
import { PlaneExterior, PLANE_HERO_WINDOW } from "@/illustrations/PlaneExterior";

<PlaneExterior className="w-full" planeClassName={styles.plane} />;
```

- **viewBox** `0 0 1200 360`. The aircraft faces right and spans x 46–1156, y 28–308. The SVG has `overflow: visible`, so the plane can leave its box.
- **Props:** `title`, `className`, `planeClassName` (class for the moving group).
- **Parts:** `[data-part="plane"]` is the whole aircraft as one group. Its transform origin is preset to the main gear position (560, 250 in viewBox units), so `rotate(-12deg)` lifts the nose the way a take-off does. `[data-part="windows"]` is the row of 19 cabin windows. `[data-part="hero-window"]` is the single amber one. `[data-part="engine"]`.
- **The intro's pull-back:** `PLANE_HERO_WINDOW` is the amber window's centre, `{ x: 699, y: 179 }` in viewBox units (58.25% across, 49.7% down). Use it as the transform origin when zooming out from the cabin window to the exterior.
- No livery or logo: white body, brand-blue fin, winglet and engine lip.

## RunwayPlane

```tsx
import { RunwayPlane } from "@/illustrations/RunwayPlane";

<RunwayPlane heading="down" className="size-8" />;
```

- **viewBox** `0 0 64 64`, square. Intended sizes: 32px on the 56px desktop runway, 14–16px at the end of the 3px mobile bar. It stays readable at 16px.
- **Props:** `title`, `className`, `heading` (`"up"` default, `"right"`, `"down"`, `"left"`), `shadow` (default true; turn it off below about 24px).
- `heading` turns the plane with an SVG attribute inside the file, so the element's CSS `transform` stays free for motion (position, the −12° take-off tilt). The shadow always falls down and to the right on screen.
- **Parts:** `[data-part="plane"]`, `[data-part="shadow"]`. Both carry a `transform` attribute: animate the `<svg>` element or a wrapper, not these.
- White in dawn, pale blue-white at night. It is drawn for the runway surface; on `--surface` in dawn it has little contrast.

## RunwayStrip

```tsx
import { RunwayStrip, RUNWAY_DASH_UNIT } from "@/illustrations/RunwayStrip";

<div className="fixed inset-y-0 left-2 w-14">
  <RunwayStrip dashesClassName={styles.dashes} />
</div>;
```

- 56px wide (`RUNWAY_WIDTH`), as tall as its parent, in px units (no viewBox), so the dashes never stretch.
- **Props:** `title`, `className`, `dashesClassName`.
- **Parts:** `surface`, `edges`, and `dashes`: the centre line, one 24px dash and one 24px gap repeating every `RUNWAY_DASH_UNIT` (48px).
- **Looping:** move `[data-part="dashes"]` with `translateY` between `0` and `RUNWAY_DASH_UNIT` px (either direction) and wrap; the group is drawn one unit beyond both ends, so the loop has no seam. For scroll-linked motion use `translateY(-(scrollY % 48)px)`.
- Colours: `--illo-runway` (slate in dawn, near-black navy at night) and `--illo-runway-mark`. Measured against the surface: `--accent` is 3.57:1 in dawn and 10.56:1 at night (above the 3:1 needed for a lit marker, below the 4.5:1 needed for small amber text in dawn); the plane is 6.54:1 in dawn and 15.27:1 at night.
