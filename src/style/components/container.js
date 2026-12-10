import { tokens } from "../tokens";

const { space, layout } = tokens;

// Page layout: every page is a <Container>, centred, mobile-first width,
// its parts stacked with 24 px between them.
export const container = {
  MuiContainer: {
    defaultProps: { component: "main", maxWidth: false },
    styleOverrides: {
      root: {
        maxWidth: layout.pageWidth,
        minHeight: "100vh",
        padding: `${space[6]}px`,
        display: "flex",
        flexDirection: "column",
        gap: `${space[6]}px`,
      },
    },
    variants: [
      {
        props: { className: "centered" },
        style: {
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
        },
      },
    ],
  },
};