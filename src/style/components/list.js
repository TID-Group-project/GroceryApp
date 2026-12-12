import { tokens } from "../tokens";

const { color, space, radius, size, layout } = tokens;

// the card look, shared by plain rows and pressable rows
const card = {
  minHeight: size.listRow,
  backgroundColor: color.surface,
  borderRadius: `${radius.md}px`,
  border: `${size.fieldBorder}px solid ${color.border}`,
};

export const list = {
  MuiList: {
    variants: [
      {
        // opt-in: <List className="cards"> shows its rows as cards
        props: { className: "cards" },
        style: {
          padding: 0,
          display: "flex",
          flexDirection: "column",
          gap: `${space[3]}px`,

          // a plain row (ItemRow, a member)
          "& .MuiListItem-padding": card,

          // a pressable row (ListCard, SharedWithBar, a user to add)
          "& .MuiListItemButton-root": {
            ...card,
            padding: `${space[3]}px ${space[4]}px`,
            "&:hover": { backgroundColor: color.primarySoft },
            "&.Mui-selected, &.Mui-selected:hover": {
              backgroundColor: color.primarySoft,
            },
            "&:focus-visible": {
              outline: `${size.focusRing}px solid ${color.onyx}`,
              outlineOffset: `${size.focusRingGap}px`,
            },
          },
          "& .MuiListItem-secondaryAction > .MuiListItemButton-root": {
            paddingRight: `${size.tapTarget + space[4]}px`,
          },

          // icons in the rows
          "& .MuiListItemIcon-root": { minWidth: 40, color: color.onyx },

          // inside a pop-up, the list scrolls instead of growing
          ".MuiDialog-paper &": {
            maxHeight: layout.modalListMaxHeight,
            overflowY: "auto",
          },
        },
      },
    ],
  },
};