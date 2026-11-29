// Smooth cross-page transitions between the landing page and the auth pages (same origin).
// Browsers without View Transitions support ignore this and navigate as usual.
export const pageTransitionCss = `
@view-transition { navigation: auto; }
::view-transition-old(root), ::view-transition-new(root) { animation-duration: 0.5s; animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1); }
@media (prefers-reduced-motion: reduce) {
  ::view-transition-old(root), ::view-transition-new(root) { animation: none; }
}
`
