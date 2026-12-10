import { tokens } from "../tokens";

const { color, space, radius, size } = tokens;

// icon + label button (Back, Home, Log out, Add). Used by components/common/LabeledIconButton
export const labeledIconButton = {
  LabeledIconButton: {
    styleOverrides: {
      root: {
        flexDirection: "column",
        gap: `${space[1]}px`,
        minWidth: size.tapTarget,
        borderRadius: `${radius.md}px`,
        "&:focus-visible": {
          outline: `${size.focusRing}px solid ${color.onyx}`,
          outlineOffset: `${size.focusRingGap}px`,
        },
      },
      // the box around the icon; circled = false leaves it without outline.
      // ownerState?. : MUI also runs this function for the root, where it is undefined
      circle: ({ theme, ownerState }) => ({
        width: size.tapTarget,
        height: size.tapTarget,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: `${radius.full}px`,
        transition: "background-color 150ms",
        // no outline: the same soft hover as a plain IconButton (like the pencil)
        ".LabeledIconButton-root:hover &": {
          backgroundColor: theme.palette.action.hover,
        },
        ...(ownerState?.circled && {
          backgroundColor: color.surface,
          border: `${size.fieldBorder}px solid ${color.border}`,
          ".LabeledIconButton-root:hover &": {
            backgroundColor: color.primarySoft,
          },
        }),
      }),
    },
  },
};