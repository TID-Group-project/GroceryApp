import { tokens } from "../tokens";

const { space, size } = tokens;

// text links, e.g. "New here? Create account"
export const link = {
  MuiLink: {
    styleOverrides: {
      root: {
        minHeight: size.tapTarget,
        padding: `0 ${space[2]}px`,
        // a disabled link is not shown, but keeps its space,
        // so the page does not move when it appears
        "&:disabled": { visibility: "hidden" },
      },
    },
  },
};