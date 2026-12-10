import { tokens } from "../tokens";

const { color, space, radius } = tokens;

// Pop-up frame
export const dialog = {
  MuiDialog: {
    styleOverrides: {
      root: {
        "& .MuiDialog-paper": {
          borderRadius: `${radius.lg}px`,
          padding: `${space[6]}px`,
          backgroundColor: color.surface,
          backgroundImage: "none",
          margin: `${space[4]}px`,
          display: "flex",
          flexDirection: "column",
          gap: `${space[4]}px`,
        },
      },
    },
  },
};