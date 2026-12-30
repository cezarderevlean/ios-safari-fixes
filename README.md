# iOS Safari fixes for mobile web apps

**[Open the live demo](https://safari-fix.themotif.app)** in Safari on an iPhone.

Tested fixes for the places where a web app and iOS Safari's own controls collide: a fixed bottom navigation bar, modal overlays, and the on-screen keyboard. They target the Liquid Glass Safari, where the page shows through behind the status bar and the bottom toolbar.

Everything reusable is in two files with no dependencies:

- [`public/ios-safari.css`](public/ios-safari.css)
- [`public/ios-safari.js`](public/ios-safari.js)

The rest of `public/` is a small demo that uses them.

## Find your problem

| Symptom | Fix |
| --- | --- |
| Safari's bottom toolbar has a different color from my bottom bar | [1](#1-bottom-bar) |
| The modal overlay stops at Safari's toolbar or at the status bar | [2](#2-dialog-overlay) |
| The toolbar changes color earlier or later than the overlay | [3](#3-overlay-timing) |
| The keyboard covers my dialog, or the page jumps when it opens | [4](#4-dialog-size) |
| The page scrolls behind an open dialog | [5](#5-page-behind-a-dialog) |
| The bottom bar floats in the middle of the page while typing | [6](#6-bottom-bar-while-typing) |
| Safari zooms in when I tap a field | [7](#7-focus-zoom) |

## Use it

1. Copy both files and load them:

   ```html
   <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
   <link rel="stylesheet" href="ios-safari.css">
   <script type="module" src="ios-safari.js"></script>
   ```

2. Use this markup:

   ```html
   <nav class="bottom-bar">…</nav>

   <dialog>
     <input autofocus>
     <div class="scroll">…the part that scrolls…</div>
   </dialog>
   ```

3. Open dialogs with `dialog.showModal()`.
4. Set your colors and sizes in the variables at the top of `ios-safari.css`.

To take a single fix, copy the section with its number. Fixes 2, 4, 5 and 6 need the matching section of the JS file too. Fix 3 builds on 2, and 2 builds on 1.

## The fixes

### 1. Bottom bar

**Cause:** Safari fills the area behind its toolbar with the background color of the element fixed to the bottom edge. A fixed element cannot draw there itself.

**Fix:** Pin the bar to `bottom: 0`, give it an opaque `background`, and add `env(safe-area-inset-bottom)` as padding. Safari extends the color.

### 2. Dialog overlay

![A dialog without and with the fix](docs/overlay.jpg)

**Cause:** Safari does not blend an overlay into the colors it paints behind the toolbar and status bar. Any full-screen layer above the bar also makes it keep the old toolbar color. That includes `::backdrop`, even a transparent one.

**Fix:**

- Turn off `::backdrop`.
- Shade the page with a layer *below* the bar, and give the bar a shade layer of its own.
- While a dialog is open, set the real backgrounds of the bar and the root to the shaded color. `color-mix()` computes it from the same variables as the overlay, so they always match.
- Without a `::backdrop`, taps outside the dialog land on `<html>`. The JS closes the dialog from there.

### 3. Overlay timing

**Cause:** Safari fades its toolbar to a new color over about 100 ms, and a page cannot turn that off.

**Fix:** Fade the overlay layers for `0.13s linear`, but switch the bar's real background at once, hidden under a layer in the normal color. If the real background fades, Safari chases every step and falls behind. In screen recordings the remaining mismatch is about one frame.

### 4. Dialog size

**Cause:** The keyboard does not resize the page, only `visualViewport`. Safari also pans the page to reveal a focused field, and reports the closed keyboard only after its animation ends.

**Fix:**

- The JS copies the visible area into `--visible-top` and `--visible-height`, and the CSS sizes the dialog from them.
- A dialog with a field starts at the top, so Safari has no reason to pan.
- Losing focus counts as a closed keyboard, so the dialog grows as the keyboard starts to leave.
- In landscape the dialog covers the bar, because there is no room for both.

### 5. Page behind a dialog

**Cause:** With the keyboard open, Safari pans the page even with `overflow: hidden` on the root. `touch-action` does not stop it either.

**Fix:** While a dialog is open, a non-passive `touchmove` listener cancels every drag that does not start in a scrollable `.scroll` element. The page position is restored on close.

### 6. Bottom bar while typing

![Typing in a page field without and with the fix](docs/keyboard.jpg)

**Cause:** Fixed elements stay attached to the full page area, so the bar slides into view when Safari pans with the keyboard open.

**Fix:** The JS sets the class `keyboard` on `<html>`, and the CSS hides the bar while a field on the page has focus. Inside a dialog the bar stays, shaded, behind the keyboard.

### 7. Focus zoom

**Cause:** Safari zooms into fields with text smaller than 16px.

**Fix:** `font-size: max(16px, 1em)` on fields. Keep it if your own styles set a field font size. Avoid `maximum-scale=1`: it blocks pinch zoom in other browsers.

## What does not work

- A full-screen overlay above the bar, at any opacity.
- `overflow: hidden` or `touch-action` alone to stop the page moving behind a dialog.
- `closedby="any"` on the dialog. This Safari does not support it yet.

## Run the demo

Open [safari-fix.themotif.app](https://safari-fix.themotif.app) on an iPhone, or run it locally:

```bash
python3 -m http.server 3001 --directory public
```

Open `http://localhost:3001` in Safari in the iOS Simulator. On an iPhone, use your computer's network address instead of `localhost`. Check Search and a place card with the keyboard open and closed, at the top and scrolled, then the trip note field and landscape.

## Tested on

Safari on iOS 27.2, iPhone 18 Pro Simulator, address bar at the bottom, portrait and landscape. Not yet checked on a physical iPhone or on older iOS versions.

Known limit: in landscape with the keyboard open and several tabs, Safari leaves almost no room for the page. Dialogs are cut off until the keyboard closes.

## License

The code is under the [MIT License](LICENSE). The demo photos are from Unsplash, under its own license. See the [photo credits](public/images/CREDITS.md).
