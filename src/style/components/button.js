import { tokens } from "../tokens";

const { color, space, radius, size } = tokens;

// the button from MUI, but overridden to use our tokens and styles
export const button = {
  MuiButton: {
    defaultProps: { disableElevation: true },
    styleOverrides: {
      root: {
        minHeight: size.tapTarget,
        padding: `${space[3]}px ${space[6]}px`,
        borderRadius: `${radius.full}px`,
        "&:focus-visible": {
          outline: `${size.focusRing}px solid ${color.onyx}`,
          outlineOffset: `${size.focusRingGap}px`,
        },
        "&.Mui-disabled": {
          backgroundColor: color.disabledBg,
          color: color.disabledText,
          borderColor: color.disabledBg,
        },
      },
      outlined: {
        backgroundColor: color.surface,
        borderColor: color.border,
        borderWidth: size.outlineBorder,
        "&:hover": {
          backgroundColor: color.primarySoft,
          borderColor: color.border,
          borderWidth: size.outlineBorder,
        },
      },
    },
  },
};