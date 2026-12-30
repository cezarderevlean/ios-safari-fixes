// iOS Safari keyboard and dialog fixes. Numbers match README.md.
// Load with <script type="module">. Works with ios-safari.css.

const root = document.documentElement;
const viewport = window.visualViewport;

// 4 and 6. Track the keyboard. Safari does not resize the page for it, and
// reports the closed keyboard only after its animation. Losing focus counts as
// closed, so dialogs are full height before the keyboard has moved away.
function syncKeyboard() {
  const typing = document.activeElement?.matches("input, textarea, [contenteditable]");
  // Compare heights, not positions: Safari also pans while the keyboard is open.
  const covered = innerHeight - viewport.height * viewport.scale > 100;
  const open = Boolean(typing && covered);

  root.classList.toggle("keyboard", open);
  if (open) {
    root.style.setProperty("--visible-top", `${viewport.offsetTop}px`);
    root.style.setProperty("--visible-height", `${viewport.height}px`);
  } else {
    root.style.removeProperty("--visible-top");
    root.style.removeProperty("--visible-height");
  }
}
viewport.addEventListener("resize", syncKeyboard);
viewport.addEventListener("scroll", syncKeyboard);
document.addEventListener("focusin", syncKeyboard);
document.addEventListener("focusout", () => requestAnimationFrame(syncKeyboard));

// 2. Without a ::backdrop, taps outside a modal dialog land on the root element.
// closedby="any" can replace this once Safari supports it.
root.addEventListener("click", (event) => {
  if (event.target === root) document.querySelector("dialog[open]")?.close();
});

// 5. While a dialog is open, cancel drags that would move the page behind it.
function keepPageStill(event) {
  if (event.touches.length > 1) return; // Allow pinch zoom.
  const list = event.target.closest(".scroll");
  if (!list || list.scrollHeight <= list.clientHeight) event.preventDefault();
}
let pageY = null;
new MutationObserver(() => {
  if (document.querySelector("dialog[open]")) {
    pageY ??= scrollY;
    // This listener slows down scrolling, so it is attached only while needed.
    document.addEventListener("touchmove", keepPageStill, { passive: false });
  } else if (pageY !== null) {
    document.removeEventListener("touchmove", keepPageStill);
    // Safari can move the page when focus jumps from its field to the dialog's.
    scrollTo(0, pageY);
    pageY = null;
  }
}).observe(document.body, { subtree: true, attributeFilter: ["open"] });
