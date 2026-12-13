export const tokens = {
  // colors
  color: {
    primary: "#266969",
    primaryHover: "#1C5050",
    onPrimary: "#FBF9FA",
    primarySoft: "#D4EBE4", // tag
    error: "#B83700",
    errorHover: "#9A2E00",
    onError: "#FBF9FA",
    onyx: "#141518", // main text, focus ring
    textMuted: "#5D615F",
    border: "#7A8580",
    background: "#FBF5EE", // Warm Cream page background
    surface: "#FBF9FA", // list rows, pop-up, field fill
    disabledBg: "#D5DDD0",
    disabledText: "#5D615F",
  },

  // spacing
  space: {
    1: 4,
    2: 8,
    3: 12,
    4: 16,
    6: 24,
  },

  // radius (px)
  radius: {
    sm: 8, // checkbox, tag
    md: 12, // inputs, list rows
    lg: 20, // pop-ups
    full: 9999, // buttons
  },
  // size (px)
  size: {
    tapTarget: 48, // buttons, checkbox area, icon buttons, delete button
    listRow: 56, // minimum list row height
    iconSmall: 16, // for eror messages icon
    focusRing: 3,
    focusRingGap: 2,
    outlineBorder: 2,
    fieldBorder: 1.5,
    fieldBorderActive: 2,
  },
  // layout (px)
  layout: {
    pageWidth: 390, // mobile-first: every page is at most 390 px wide
    modalListMaxHeight: 280, // max height for scrollable user search list
  },
  // typography
  font: {
    body: '"DM Sans", sans-serif',
    heading: '"DM Serif Display", serif',
  },
  // text (font sizes (px))
  text: {
    display: { size: 36, lineHeight: 44, weight: 400 }, // DM Serif Display
    title: { size: 28, lineHeight: 36, weight: 400 }, // DM Serif Display
    heading: { size: 20, lineHeight: 28, weight: 600 },
    item: { size: 18, lineHeight: 26, weight: 500 },
    body: { size: 16, lineHeight: 24, weight: 400 },
    label: { size: 16, lineHeight: 24, weight: 600 },
    caption: { size: 14, lineHeight: 20, weight: 500 },
  },
};
