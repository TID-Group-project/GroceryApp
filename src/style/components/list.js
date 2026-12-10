import { tokens } from "../tokens";

const { color, space, radius, size, layout } = tokens;

export const list = {
  // list card (a pressable row)
  MuiListItemButton: {
    styleOverrides: {
      root: {
        minHeight: size.listRow,
        padding: `${space[3]}px ${space[4]}px`,
        borderRadius: `${radius.md}px`,
        backgroundColor: color.surface,
        border: `${size.fieldBorder}px solid ${color.border}`,
        "&:hover": { backgroundColor: color.primarySoft },
        "&.Mui-selected": {
          backgroundColor: color.primarySoft,
          "&:hover": { backgroundColor: color.primarySoft },
        },
        "&:focus-visible": {
          outline: `${size.focusRing}px solid ${color.onyx}`,
          outlineOffset: `${size.focusRingGap}px`,
        },
        "&.MuiListItem-secondaryAction > .MuiListItemButton-root": {
          paddingRight: `${size.tapTarget + space[4]}px`,
        },
      },
    },
  },

  // the stack of list cards
  MuiList: {
    styleOverrides: {
      root: {
        padding: 0,
        display: "flex",
        flexDirection: "column",
        gap: `${space[3]}px`,
        ".MuiDialog-paper &": {
          maxHeight: layout.modalListMaxHeight,
          overflowY: "auto",
        },
      },
    },
  },

  MuiListItem: {
    styleOverrides: {
      root: {
        minHeight: size.listRow,
        backgroundColor: color.surface,
        borderRadius: `${radius.md}px`,
        border: `${size.fieldBorder}px solid ${color.border}`,
        marginBottom: `${space[2]}px`,
        "&:not(.MuiListItem-padding)": {
          border: "none",
          backgroundColor: "transparent",
        },
      },
    },
  },

  MuiListItemIcon: {
    styleOverrides: {
      root: {
        minWidth: 40,
        color: color.onyx,
      },
    },
  },
};