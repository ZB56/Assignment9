/**
 * theme.ts — the University of Oklahoma color palette used by every screen.
 *
 * Keeping the colors in one place means the home screen, the tab bar, the
 * headers, and the modal all pull from the same values, so the crimson and
 * cream styling stays consistent across the whole app.
 *
 * Crimson #841617 and cream #FDF9D8 are OU's official brand colors.
 */
export const OU = {
  crimson: '#841617', // primary: headers, buttons, active tab, accents
  crimsonDark: '#5E0F10', // pressed states and the delete button's border
  cream: '#FDF9D8', // screen backgrounds and text on crimson
  creamDark: '#F2EBC0', // borders and dividers on cream backgrounds
  white: '#FFFFFF', // card faces, so rows stand out from the cream page
  ink: '#2B1A1A', // body text (a warm near-black that suits cream)
  muted: '#7A6A5A', // secondary text such as email addresses and hints
};
