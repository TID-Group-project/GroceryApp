import { tokens } from "../tokens";

const { color, space, radius, size } = tokens;

// the "⋯" menu of a list: the box and each option inside it
export const menu = {
  // the box that opens when you tap ⋯
  MuiMenu: {
    styleOverrides: {
      paper: {
        borderRadius: `${radius.md}px`,
        backgroundColor: color.surface,
        border: `${size.fieldBorder}px solid ${color.border}`,
        boxShadow: "none",
      },
      // the MuiList override adds a 12 px gap, which a menu doesn't need
      list: { padding: `${space[1]}px 0`, gap: 0 },
    },
  },

  // each option inside the box (Rename, Delete list…)
  MuiMenuItem: {
    styleOverrides: {
      root: {
        minHeight: size.tapTarget,
        gap: `${space[3]}px`,
        // icons take the colour of the text, so "Delete list" is red as a whole
        "& .MuiListItemIcon-root": { minWidth: 0, color: "inherit" },
      },
    },
  },
};